from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import JobApplication, JobPosting, Review, SkillCategory
from .serializers import JobApplicationSerializer, JobPostingSerializer, ReviewSerializer, SkillCategorySerializer


class SkillCategoryViewSet(viewsets.ModelViewSet):
    queryset = SkillCategory.objects.all()
    serializer_class = SkillCategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    search_fields = ["name"]


class JobPostingViewSet(viewsets.ModelViewSet):
    queryset = JobPosting.objects.select_related("posted_by", "category").filter(is_active=True)
    serializer_class = JobPostingSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["employment_type", "work_mode", "category"]
    search_fields = ["title", "description", "location"]
    ordering_fields = ["created_at", "salary_min", "salary_max"]

    def perform_create(self, serializer):
        serializer.save(posted_by=self.request.user)

    @action(detail=True, methods=["post"])
    def apply(self, request, pk=None):
        job = self.get_object()
        serializer = JobApplicationSerializer(data={**request.data, "job": job.id})
        serializer.is_valid(raise_exception=True)
        serializer.save(applicant=request.user, job=job)
        return Response(serializer.data, status=201)


class JobApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["status", "job"]

    def get_queryset(self):
        user = self.request.user
        return JobApplication.objects.filter(applicant=user) | JobApplication.objects.filter(job__posted_by=user)

    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user)


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.select_related("reviewer", "reviewee")
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["reviewee", "rating"]

    def perform_create(self, serializer):
        serializer.save(reviewer=self.request.user)
