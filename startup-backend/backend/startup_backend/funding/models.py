from django.conf import settings
from django.db import models
from core.models import BaseModel
from startup.models import StartupProfile


class FundingProgram(BaseModel):
    class FundingType(models.TextChoices):
        ANGEL = "angel", "Angel Investment"
        VC = "venture_capital", "Venture Capital"
        GRANT = "grant", "Grant"
        LOAN = "loan", "Loan"
        ACCELERATOR = "accelerator", "Accelerator Program"
        SPONSORSHIP = "sponsorship", "Sponsorship"

    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="funding_programs")
    name = models.CharField(max_length=200)
    funding_type = models.CharField(max_length=20, choices=FundingType.choices)
    description = models.TextField()
    amount_min = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    amount_max = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    industry_focus = models.CharField(max_length=150, blank=True)
    eligible_stages = models.JSONField(default=list, blank=True)
    country = models.CharField(max_length=100, blank=True)
    deadline = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "funding_programs"
        indexes = [models.Index(fields=["funding_type", "is_active"])]

    def __str__(self):
        return self.name


class FundingApplication(BaseModel):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        SUBMITTED = "submitted", "Submitted"
        UNDER_REVIEW = "under_review", "Under Review"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    program = models.ForeignKey(FundingProgram, on_delete=models.CASCADE, related_name="applications")
    startup = models.ForeignKey(StartupProfile, on_delete=models.CASCADE, related_name="funding_applications")
    applicant = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="funding_applications")
    amount_requested = models.DecimalField(max_digits=14, decimal_places=2)
    use_of_funds = models.TextField(blank=True)
    pitch_deck = models.FileField(upload_to="funding_pitch_decks/", blank=True, null=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)

    class Meta:
        db_table = "funding_applications"

    def __str__(self):
        return f"{self.startup.name} -> {self.program.name}"
