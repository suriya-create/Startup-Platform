import secrets
from rest_framework import serializers
from .models import Event, EventRegistration, GalleryItem


class GalleryItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryItem
        fields = ["id", "event", "image", "video_url", "caption"]
        read_only_fields = ["id"]


class EventSerializer(serializers.ModelSerializer):
    organizer_name = serializers.CharField(source="organizer.full_name", read_only=True)
    registration_count = serializers.IntegerField(source="registrations.count", read_only=True)
    gallery_items = GalleryItemSerializer(many=True, read_only=True)

    class Meta:
        model = Event
        fields = ["id", "organizer", "organizer_name", "title", "description", "event_type", "city",
                  "is_online", "start_at", "end_at", "banner_image", "capacity", "is_published",
                  "registration_count", "gallery_items", "created_at"]
        read_only_fields = ["id", "organizer", "created_at"]


class EventRegistrationSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source="event.title", read_only=True)

    class Meta:
        model = EventRegistration
        fields = ["id", "event", "event_title", "attendee", "ticket_type", "status", "qr_code_token", "created_at"]
        read_only_fields = ["id", "attendee", "status", "qr_code_token", "created_at"]

    def create(self, validated_data):
        validated_data["qr_code_token"] = secrets.token_hex(16)
        return super().create(validated_data)
