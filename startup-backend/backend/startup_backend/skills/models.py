from django.conf import settings
from django.db import models
from core.models import BaseModel


class SkillCategory(BaseModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)
    icon = models.CharField(max_length=50, blank=True)

    class Meta:
        db_table = "skill_categories"
        verbose_name_plural = "skill categories"

    def __str__(self):
        return self.name


class JobPosting(BaseModel):
    class EmploymentType(models.TextChoices):
        FULL_TIME = "full_time", "Full-Time"
        PART_TIME = "part_time", "Part-Time"
        CONTRACT = "contract", "Contract"
        FREELANCE = "freelance", "Freelance"
        INTERNSHIP = "internship", "Internship"

    class WorkMode(models.TextChoices):
        REMOTE = "remote", "Remote"
        HYBRID = "hybrid", "Hybrid"
        ONSITE = "onsite", "On-site"

    posted_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="job_postings")
    category = models.ForeignKey(SkillCategory, on_delete=models.SET_NULL, null=True, related_name="jobs")
    title = models.CharField(max_length=200)
    description = models.TextField()
    skills_required = models.JSONField(default=list, blank=True)
    employment_type = models.CharField(max_length=20, choices=EmploymentType.choices)
    work_mode = models.CharField(max_length=20, choices=WorkMode.choices)
    salary_min = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    salary_max = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    location = models.CharField(max_length=150, blank=True)
    experience_level = models.CharField(max_length=50, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "job_postings"
        indexes = [models.Index(fields=["employment_type", "work_mode", "is_active"])]

    def __str__(self):
        return self.title


class JobApplication(BaseModel):
    class Status(models.TextChoices):
        SUBMITTED = "submitted", "Submitted"
        UNDER_REVIEW = "under_review", "Under Review"
        SHORTLISTED = "shortlisted", "Shortlisted"
        INTERVIEW = "interview", "Interview Scheduled"
        REJECTED = "rejected", "Rejected"
        OFFERED = "offered", "Offer Received"
        HIRED = "hired", "Hired"

    job = models.ForeignKey(JobPosting, on_delete=models.CASCADE, related_name="applications")
    applicant = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="job_applications")
    cover_letter = models.TextField(blank=True)
    resume = models.FileField(upload_to="resumes/", blank=True, null=True)
    expected_salary = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SUBMITTED)

    class Meta:
        db_table = "job_applications"
        unique_together = ("job", "applicant")

    def __str__(self):
        return f"{self.applicant.email} -> {self.job.title}"


class Review(BaseModel):
    reviewer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews_given")
    reviewee = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews_received")
    rating = models.PositiveSmallIntegerField()
    comment = models.TextField(blank=True)

    class Meta:
        db_table = "reviews"
        unique_together = ("reviewer", "reviewee")

    def __str__(self):
        return f"{self.reviewer.email} -> {self.reviewee.email}: {self.rating}"
