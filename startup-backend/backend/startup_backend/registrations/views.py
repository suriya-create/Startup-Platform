import mimetypes
import os

from django.http import FileResponse, Http404
from rest_framework import serializers, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from core.models import AuditLog
from core.permissions import IsAdminRole

from . import models as m
from . import services as svc
from .presenters import doc_json, present


def _fail(e):
    return Response(e.detail, status=e.status)


class _Base(APIView):
    permission_classes = [IsAuthenticated]

    def registration(self, request):
        """Only ever the CURRENT user's registration — there is no way to address someone else's."""
        try:
            return request.user.registration
        except m.Registration.DoesNotExist:
            return None

    def need(self, request):
        reg = self.registration(request)
        if reg is None:
            raise svc.RegistrationError({"detail": "Registration has not been started."}, 404)
        return reg


class MyRegistrationView(_Base):
    """GET = View Details (everything saved for the signed-in user)."""

    def get(self, request):
        reg = self.registration(request)
        if reg is None:
            return Response({"registration": None, "role": request.user.role,
                             "can_register": request.user.role in svc.ROLE_CONFIG})
        svc.sync_status(reg)
        return Response(present(reg))


class StartView(_Base):
    def post(self, request):
        try:
            reg = svc.start_registration(request.user)
        except svc.RegistrationError as e:
            return _fail(e)
        return Response(present(reg), status=status.HTTP_201_CREATED)


class StepView(_Base):
    def put(self, request, key):
        try:
            reg = self.need(request)
            body = request.data
            data = body.get("data", {})
            if not isinstance(data, dict):
                raise svc.RegistrationError({"data": "Must be an object."})
            complete = body.get("complete", True)
            if not isinstance(complete, bool):
                raise svc.RegistrationError({"complete": "Must be true or false."})
            svc.save_step(reg, key, data, complete=complete)
        except svc.RegistrationError as e:
            return _fail(e)
        return Response(present(reg))

    patch = put


class DetailsView(_Base):
    """PATCH = Edit Details (any saved field, any time, own data only)."""

    def patch(self, request):
        try:
            reg = self.need(request)
            if reg.status in (m.RegistrationStatus.UNDER_REVIEW,):
                raise svc.RegistrationError({"detail": "Details are locked while under review."}, 409)
            data, account = request.data.get("data", {}), request.data.get("account")
            if not isinstance(data, dict) or (account is not None and not isinstance(account, dict)):
                raise svc.RegistrationError({"detail": "'data' and 'account' must be objects."})
            svc.update_details(reg, data, account)
        except svc.RegistrationError as e:
            return _fail(e)
        return Response(present(reg))


class SubmitView(_Base):
    def post(self, request):
        try:
            reg = svc.submit(self.need(request))
        except svc.RegistrationError as e:
            return _fail(e)
        return Response(present(reg))


class DocumentsView(_Base):
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        reg = self.registration(request)
        return Response([doc_json(d) for d in reg.documents.all()] if reg else [])

    def post(self, request):
        try:
            reg = self.need(request)
            upload = request.FILES.get("file")
            if upload is None:
                raise svc.RegistrationError({"file": "No file was uploaded."})
            doc = svc.add_document(reg, request.data.get("kind", ""), upload)
        except svc.RegistrationError as e:
            return _fail(e)
        return Response(doc_json(doc), status=status.HTTP_201_CREATED)


class DocumentDetailView(_Base):
    def _doc(self, request, pk):
        reg = self.registration(request)
        if reg is None:
            raise Http404
        try:
            return reg.documents.get(pk=pk)  # scoped to the caller's own registration
        except (m.RegistrationDocument.DoesNotExist, ValueError, serializers.ValidationError):
            raise Http404

    def delete(self, request, pk):
        doc = self._doc(request, pk)
        if doc.registration.status == m.RegistrationStatus.UNDER_REVIEW:
            return Response({"detail": "Documents are locked while under review."}, status=409)
        svc.delete_document(doc)
        return Response(status=status.HTTP_204_NO_CONTENT)


class DocumentDownloadView(DocumentDetailView):
    def get(self, request, pk):
        doc = self._doc(request, pk)
        ext = os.path.splitext(doc.file.name)[1].lower()
        ctype = mimetypes.guess_type(doc.file.name)[0] or "application/octet-stream"
        inline = ext in (".jpg", ".jpeg", ".png", ".webp", ".pdf")
        resp = FileResponse(doc.file.open("rb"), content_type=ctype, as_attachment=not inline, filename=doc.original_name)
        resp["X-Content-Type-Options"] = "nosniff"
        resp["Cache-Control"] = "private, no-store"
        return resp


class ReviewStatusView(APIView):
    """Staff only: move a SUBMITTED registration to under_review / approved / rejected."""
    permission_classes = [IsAuthenticated, IsAdminRole]

    def patch(self, request, pk):
        try:
            reg = m.Registration.objects.select_related("user").get(pk=pk)
        except (m.Registration.DoesNotExist, ValueError, serializers.ValidationError):
            raise Http404
        try:
            svc.set_review_status(reg, request.data.get("status"), request.user, request.data.get("note", ""))
        except svc.RegistrationError as e:
            return _fail(e)
        AuditLog.objects.create(actor_id=request.user.id, actor_email=request.user.email, action="registration.review",
                                model_name="Registration", object_id=str(reg.id), metadata={"status": reg.status})
        return Response({"id": str(reg.id), "status": reg.status, "review_note": reg.review_note})
