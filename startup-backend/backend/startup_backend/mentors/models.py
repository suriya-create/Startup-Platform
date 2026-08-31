from django.conf import settings
from django.db import models
from core.models import BaseModel


class MentorProfile(BaseModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mentor_profile")
    expertise = models.JSONField(default=list, blank=True)
    industries = models.JSONField(default=list, blank=True)
    session_types = models.JSONField(default=list, blank=True)
    availability = models.JSONField(default=list, blank=True)
    years_experience = models.PositiveSmallIntegerField(default=0)
    hourly_rate = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    is_free = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)

    class Meta:
        db_table = "mentor_profiles"

    def __str__(self):
        return f"Mentor: {self.user.email}"


class MentorSession(BaseModel):
    class Status(models.TextChoices):
        REQUESTED = "requested", "Requested"
        CONFIRMED = "confirmed", "Confirmed"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    mentor = models.ForeignKey(MentorProfile, on_delete=models.CASCADE, related_name="sessions")
    mentee = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mentor_sessions")
    session_type = models.CharField(max_length=50, blank=True)
    scheduled_at = models.DateTimeField()
    duration_minutes = models.PositiveSmallIntegerField(default=30)
    topic = models.TextField(blank=True)
    meeting_link = models.URLField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.REQUESTED)

    class Meta:
        db_table = "mentor_sessions"
        ordering = ["-scheduled_at"]

    def __str__(self):
        return f"{self.mentee.email} with {self.mentor.user.email}"
