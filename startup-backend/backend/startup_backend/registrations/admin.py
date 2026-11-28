from django.contrib import admin

from . import models as m


@admin.register(m.Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = ("user", "role", "status", "reference_id", "submitted_at")
    list_filter = ("role", "status")
    search_fields = ("user__email", "reference_id")
    readonly_fields = ("user", "role", "reference_id", "submitted_at")


@admin.register(m.RegistrationDocument)
class RegistrationDocumentAdmin(admin.ModelAdmin):
    list_display = ("registration", "kind", "original_name", "size")


for _model in (m.FounderRoleProfile, m.ProfessionalRoleProfile, m.FreelancerRoleProfile, m.EmployerRoleProfile,
               m.InvestorRoleProfile, m.MentorRoleProfile, m.SponsorRoleProfile, m.CommunityRoleProfile):
    admin.site.register(_model)
