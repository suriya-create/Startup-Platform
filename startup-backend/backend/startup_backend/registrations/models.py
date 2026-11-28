import os
import uuid

from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.db import models

from core.models import BaseModel

# Uploaded registration files live OUTSIDE MEDIA_ROOT (which config.urls serves publicly in DEBUG)
# and are only ever handed out through the authenticated download endpoint.
def private_storage():
    """Callable storage so migrations never embed a machine-specific path."""
    return FileSystemStorage(location=str(settings.PRIVATE_MEDIA_ROOT))


class RegistrationStatus(models.TextChoices):
    NOT_STARTED = "not_started", "Not Started"
    IN_PROGRESS = "in_progress", "In Progress"
    EMAIL_PENDING = "email_verification_pending", "Email Verification Pending"
    PROFILE_INCOMPLETE = "profile_incomplete", "Profile Incomplete"
    SUBMITTED = "submitted", "Submitted"
    UNDER_REVIEW = "under_review", "Under Review"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"


# Statuses at/after submission: only staff can move a registration between these.
LOCKED_STATUSES = {
    RegistrationStatus.SUBMITTED, RegistrationStatus.UNDER_REVIEW,
    RegistrationStatus.APPROVED, RegistrationStatus.REJECTED,
}


class Registration(BaseModel):
    """Shared registration record: one per user, for every role."""

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="registration")
    role = models.CharField(max_length=20, db_index=True)
    status = models.CharField(max_length=30, choices=RegistrationStatus.choices, default=RegistrationStatus.NOT_STARTED, db_index=True)
    current_step = models.PositiveSmallIntegerField(default=1)
    completed_steps = models.JSONField(default=list, blank=True)
    reference_id = models.CharField(max_length=32, unique=True, null=True, blank=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="reviewed_registrations")
    review_note = models.TextField(blank=True)

    class Meta(BaseModel.Meta):
        db_table = "registrations"

    def __str__(self):
        return f"{self.user.email} [{self.role}] {self.status}"


def _upload_path(instance, filename):
    ext = os.path.splitext(filename)[1].lower()
    return f"registrations/{instance.registration.user_id}/{uuid.uuid4().hex}{ext}"


class RegistrationDocument(BaseModel):
    registration = models.ForeignKey(Registration, on_delete=models.CASCADE, related_name="documents")
    kind = models.CharField(max_length=40)
    file = models.FileField(upload_to=_upload_path, storage=private_storage)
    original_name = models.CharField(max_length=255)
    content_type = models.CharField(max_length=100, blank=True)
    size = models.PositiveIntegerField(default=0)

    class Meta(BaseModel.Meta):
        db_table = "registration_documents"
        indexes = [models.Index(fields=["registration", "kind"])]


class RoleProfile(BaseModel):
    """Abstract base for the eight role-specific profile models."""

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="%(class)s")
    registration = models.OneToOneField(Registration, on_delete=models.CASCADE, related_name="%(class)s")

    location = models.CharField(max_length=150, blank=True)
    professional_title = models.CharField(max_length=150, blank=True)
    bio = models.TextField(blank=True)
    linkedin_url = models.URLField(max_length=300, blank=True)
    website_url = models.URLField(max_length=300, blank=True)

    class Meta:
        abstract = True


def _text(**kw): return models.TextField(blank=True, **kw)
def _char(n=200, **kw): return models.CharField(max_length=n, blank=True, **kw)
def _url(): return models.URLField(max_length=300, blank=True)
def _list(): return models.JSONField(default=list, blank=True)
def _money(): return models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)


class FounderRoleProfile(RoleProfile):
    startup_name = _char(); industry = _char(100); startup_stage = _char(50)
    founded_date = models.DateField(null=True, blank=True)
    startup_description = _text(); startup_website = _url(); startup_location = _char(150)
    business_model = _char(150); problem_statement = _text(); proposed_solution = _text()
    target_audience = _text(); market_opportunity = _text(); competitors = _text(); revenue_model = _text()
    executive_summary = _text(); vision_mission = _text(); products_services = _text()
    marketing_strategy = _text(); business_strategy = _text(); financial_overview = _text()
    founder_details = _text(); cofounder_details = _text()
    team_members = _list(); team_roles = _text(); skills_experience = _text(); team_linkedin_profiles = _list()
    funding_requirement = _text(); funding_stage = _char(50); investment_amount = _money()
    current_funding_status = _char(150); previous_investments = _text(); use_of_funds = _text()

    class Meta(RoleProfile.Meta):
        db_table = "reg_founder_profiles"


class ProfessionalRoleProfile(RoleProfile):
    current_company = _char(); years_experience = models.PositiveSmallIntegerField(null=True, blank=True)
    industry = _char(100); employment_status = _char(50)
    skills = _list(); work_experience = _text()
    portfolio_url = _url(); github_url = _url()
    education = _text(); certifications = _text()
    preferred_roles = _list(); employment_type = _char(50); preferred_locations = _list()
    expected_salary = _money(); salary_currency = _char(10); notice_period = _char(50)

    class Meta(RoleProfile.Meta):
        db_table = "reg_professional_profiles"


class FreelancerRoleProfile(RoleProfile):
    business_name = _char(); years_freelancing = models.PositiveSmallIntegerField(null=True, blank=True); industry = _char(100)
    services_offered = _list(); service_description = _text()
    skills = _list(); work_experience = _text()
    portfolio_url = _url(); project_examples = _text()
    hourly_rate = _money(); project_rate = _money(); rate_currency = _char(10)
    availability = _char(100); preferred_work_type = _char(100); payment_preferences = _char(200)

    class Meta(RoleProfile.Meta):
        db_table = "reg_freelancer_profiles"


class EmployerRoleProfile(RoleProfile):
    company_name = _char(); company_website = _url(); company_location = _char(150)
    industry = _char(100); company_size = _char(50)
    hiring_requirements = _text(); positions_open = models.PositiveSmallIntegerField(null=True, blank=True)
    job_title = _char(); job_description = _text()
    experience_level = _char(50); employment_type = _char(50)
    salary_min = _money(); salary_max = _money(); work_location = _char(150)
    required_skills = _list(); work_mode = _char(50); benefits = _text()

    class Meta(RoleProfile.Meta):
        db_table = "reg_employer_profiles"


class InvestorRoleProfile(RoleProfile):
    investor_type = _char(50); organization = _char(); investment_experience = _text()
    startup_stages = _list(); investment_location = _char(150); previous_investments = _text()
    preferred_industries = _list()
    min_investment = _money(); max_investment = _money(); investment_currency = _char(10)
    portfolio_website = _url(); portfolio_description = _text()

    class Meta(RoleProfile.Meta):
        db_table = "reg_investor_profiles"


class MentorRoleProfile(RoleProfile):
    current_organization = _char(); years_experience = models.PositiveSmallIntegerField(null=True, blank=True)
    expertise = _list(); industry_knowledge = _list(); mentorship_topics = _list()
    mentorship_mode = _char(50); mentorship_goals = _text()
    availability = _char(200); hours_per_week = models.PositiveSmallIntegerField(null=True, blank=True); time_zone = _char(60)

    class Meta(RoleProfile.Meta):
        db_table = "reg_mentor_profiles"


class SponsorRoleProfile(RoleProfile):
    contact_person = _char(); organization_name = _char(); organization_type = _char(100); industry = _char(100)
    sponsorship_type = _char(100); sponsorship_description = _text()
    preferred_programs = _list()
    sponsorship_budget = _money(); budget_currency = _char(10); contribution_type = _char(100)
    sponsorship_benefits = _text(); sponsorship_preferences = _text()

    class Meta(RoleProfile.Meta):
        db_table = "reg_sponsor_profiles"


class CommunityRoleProfile(RoleProfile):
    interests = _list(); industry = _char(100); skills = _list()
    community_groups = _list(); preferred_activities = _list()

    class Meta(RoleProfile.Meta):
        db_table = "reg_community_profiles"
