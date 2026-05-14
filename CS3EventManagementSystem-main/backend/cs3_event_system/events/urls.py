from django.urls import path
from .views import get_events, get_event_detail, calendar_events, calendar_year, dashboard
from .views import login, logout, profile


# URLS:
# This file maps URL paths to specific view functions.
# When a user visits a URL, Django calls the corresponding view.

urlpatterns = [
    # Auth
    path('auth/login/', login),
    path('auth/logout/', logout),
    path('auth/profile/', profile),

    # Dashboard
    path('dashboard/', dashboard),

    # Events
    path('events/', get_events),                     # GET list (with filters), POST create
    path('events/<int:event_id>/', get_event_detail),# GET single, PUT update, DELETE delete

    # Calendar
    path('calendar/', calendar_events),              # ?year=&month=
    path('calendar/year/', calendar_year),           # ?year=
]

