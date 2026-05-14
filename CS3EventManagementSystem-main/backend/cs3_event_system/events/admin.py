from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, Event

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Extra Info", {"fields": ("bio", "permissions")}),
    )

admin.site.register(Event)
