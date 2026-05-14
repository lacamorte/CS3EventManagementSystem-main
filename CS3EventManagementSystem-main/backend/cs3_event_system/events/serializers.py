from rest_framework import serializers
from django.utils import timezone
from .models import Event

# SERIALIZER:
# A serializer converts complex data (like Django models) into JSON format
# and also allows JSON data to be converted back into model instances.
# It is mainly used when building APIs.

class EventSerializer(serializers.ModelSerializer):
    status = serializers.SerializerMethodField()
    date = serializers.SerializerMethodField()
    time = serializers.SerializerMethodField()
    program_design_url = serializers.SerializerMethodField()
    published_materials_url = serializers.SerializerMethodField()
    event_poster_url = serializers.SerializerMethodField()
    line_budget_url = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "id", "title", "status", "start_datetime", "end_datetime", "date", "time", "venue",
            "description", "program_head", "image",
            "program_design_url", "published_materials_url",
            "event_poster_url", "line_budget_url",
            "created_at", "updated_at"
        ]


    def get_status(self, obj):
        now = timezone.now()
        if obj.start_datetime > now:
            return "upcoming"
        elif obj.start_datetime <= now <= obj.end_datetime:
            return "ongoing"
        return "completed"

    def get_date(self, obj):
        return obj.start_datetime.date().isoformat()

    def get_time(self, obj):
        start = obj.start_datetime.strftime('%I:%M %p').lstrip('0')
        end = obj.end_datetime.strftime('%I:%M %p').lstrip('0')
        return f"{start} – {end}"

    def get_program_design_url(self, obj):
        return obj.program_design.url if obj.program_design else None

    def get_published_materials_url(self, obj):
        return obj.publication_materials.url if obj.publication_materials else None

    def get_event_poster_url(self, obj):
        return obj.event_poster.url if obj.event_poster else None

    def get_line_budget_url(self, obj):
        return obj.line_item_budget.url if obj.line_item_budget else None

        
    def validate(self, data):
        start = data.get('start_datetime')
        end = data.get('end_datetime')

        if start and end:
            if start >= end:
                raise serializers.ValidationError({
                    "end_datetime": "End date must be after start date."
                })

        return data