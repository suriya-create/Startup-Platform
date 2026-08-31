from django.conf import settings
from django.db import models
from core.models import BaseModel
from startup.models import StartupProfile


class InvestorProfile(BaseModel):
    class InvestorType(models.TextChoices):
        ANGEL = "angel", "Angel Investor"
        VC = "venture_capital", "Venture Capital"
        CORPORATE = "corporate", "Corporate Investor"
        FAMILY_OFFICE = "family_office", "Family Office"
        FIRM = "investment_firm", "Investment Firm"
        ACCELERATOR = "accelerator", "Accelerator"
        INCUBATOR = "incubator", "Incubator"

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="investor_profile")
    investor_type = models.CharField(max_length=20, choices=InvestorType.choices)
    company_name = models.CharField(max_length=150, blank=True)
    preferred_industries = models.JSONField(default=list, blank=True)
    preferred_stages = models.JSONField(default=list, blank=True)
    investment_range_min = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    investment_range_max = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    years_experience = models.PositiveSmallIntegerField(default=0)
    is_kyc_verified = models.BooleanField(default=False)

    class Meta:
        db_table = "investor_profiles"

    def __str__(self):
        return f"Investor: {self.user.email}"


class InvestmentInterest(BaseModel):
    class Status(models.TextChoices):
        SENT = "sent", "Sent"
        ACKNOWLEDGED = "acknowledged", "Acknowledged"
        MEETING_SCHEDULED = "meeting_scheduled", "Meeting Scheduled"
        NEGOTIATING = "negotiating", "Negotiating"
        INVESTED = "invested", "Invested"
        DECLINED = "declined", "Declined"

    investor = models.ForeignKey(InvestorProfile, on_delete=models.CASCADE, related_name="interests")
    startup = models.ForeignKey(StartupProfile, on_delete=models.CASCADE, related_name="investment_interests")
    amount_offered = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    message = models.TextField(blank=True)
    status = models.CharField(max_length=25, choices=Status.choices, default=Status.SENT)

    class Meta:
        db_table = "investment_interests"

    def __str__(self):
        return f"{self.investor.user.email} -> {self.startup.name}"


class InvestorMeeting(BaseModel):
    interest = models.ForeignKey(InvestmentInterest, on_delete=models.CASCADE, related_name="meetings")
    scheduled_at = models.DateTimeField()
    meeting_type = models.CharField(max_length=50, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "investor_meetings"
        ordering = ["-scheduled_at"]

    def __str__(self):
        return f"Meeting: {self.interest}"
