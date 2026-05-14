from django.db import models
from django.core.exceptions import ValidationError
from django.utils import timezone
from django.contrib.auth.models import AbstractUser

# MODELS:
# Models define the structure of your database tables.
# Each class represents a table, and each attribute is a column.

#TO validate the memory size of the images: program_design, line_item_budget, event_poster
def validate_image_size(file):
    max_size_mb = 5
    if file.size > max_size_mb * 1024 * 1024:
        raise ValidationError("Image must not exceed 5 MB")

#TO validate the memory size of the file: publication_materials
def validate_file_size(file):
    max_size_mb = 10
    if file.size > max_size_mb * 1024 * 1024:
        raise ValidationError("PDF must not exceed 10 MB")
    
    
class CustomUser(AbstractUser):
    bio = models.TextField(blank=True, null=True)
    permissions = models.JSONField(default=list, blank=True)

    def __str__(self):
        return self.username

class Event(models.Model):
    title = models.CharField(max_length=200)  
    venue = models.CharField(max_length=200)
    description = models.TextField()
    start_datetime = models.DateTimeField()
    end_datetime = models.DateTimeField()
    program_head = models.CharField(max_length=100)

    program_design = models.FileField(upload_to='events/', blank=True, null=True, validators=[validate_file_size])
    event_poster = models.ImageField(upload_to='events/', blank=True, null=True, validators=[validate_image_size])
    image = models.ImageField(upload_to='events/', null=True, blank=True, validators=[validate_image_size])
    line_item_budget = models.FileField(upload_to='events/', blank=True, null=True, validators=[validate_file_size])
    publication_materials = models.FileField(upload_to='events/pdfs/', blank=True, null=True, validators=[validate_file_size])
    created_at = models.DateTimeField(default=timezone.now)   # set once when created
    updated_at = models.DateTimeField(auto_now=True)       # updates every save

    def clean(self):
        if self.start_datetime and self.end_datetime:
            if self.start_datetime >= self.end_datetime:
                raise ValidationError({
                    'end_datetime': "End date must be after start date."
                })

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} - {self.program_head}: {self.venue}"# This defines how the object appears in admin panel / shell