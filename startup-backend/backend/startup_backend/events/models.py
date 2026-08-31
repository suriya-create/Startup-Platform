from django.conf import settings
from django.db import models
from core.models import BaseModel


class Event(BaseModel):
    class EventType(models.TextChoices):
        COMPETITION = "competition", "Startup Competition"
        WORKSHOP = "workshop", "Workshop"
        FUNDING = "funding", "Investor & Funding Event"
        TECHNOLOGY = "technology", "Technology & Innovation"
        MEETUP = "meetup", "Community Meetup"
        PRODUCT_LAUNCH = "product_launch", "Product Launch"

    organizer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="organized_events")
    title = models.CharField(max_length=200)
    description = models.TextField()
    event_type = models.CharField(max_length=20, choices=EventType.choices)
    city = models.CharField(max_length=100, blank=True)
    is_online = models.BooleanField(default=False)
    start_at = models.DateTimeField()
    end_at = models.DateTimeField(null=True, blank=True)
    banner_image = models.ImageField(upload_to="event_banners/", blank=True, null=True)
    capacity = models.PositiveIntegerField(null=True, blank=True)
    is_published = models.BooleanField(default=True)

    class Meta:
        db_table = "events"
        indexes = [models.Index(fields=["event_type", "start_at"])]

    def __str__(self):
        return self.title


class EventRegistration(BaseModel):
    class TicketType(models.TextChoices):
        GENERAL = "general", "General Admission"
        VIP = "vip", "VIP Pass"

    class Status(models.TextChoices):
        REGISTERED = "registered", "Registered"
        ATTENDED = "attended", "Attended"
        CANCELLED = "cancelled", "Cancelled"

    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="registrations")
    attendee = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="event_registrations")
    ticket_type = models.CharField(max_length=20, choices=TicketType.choices, default=TicketType.GENERAL)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.REGISTERED)
    qr_code_token = models.CharField(max_length=64, blank=True)

    class Meta:
        db_table = "event_registrations"
        unique_together = ("event", "attendee")

    def __str__(self):
        return f"{self.attendee.email} -> {self.event.title}"


class GalleryItem(BaseModel):
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="gallery_items")
    image = models.ImageField(upload_to="event_gallery/", blank=True, null=True)
    video_url = models.URLField(blank=True)
    caption = models.CharField(max_length=200, blank=True)

    class Meta:
        db_table = "event_gallery_items"

    def __str__(self):
        return self.caption or f"Gallery item for {self.event.title}"
