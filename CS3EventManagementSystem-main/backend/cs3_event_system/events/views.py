from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes, authentication_classes
from django.utils import timezone
from datetime import datetime, timedelta
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from .models import Event
from .serializers import EventSerializer
from django.core.exceptions import ValidationError
from django.contrib.auth import authenticate
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.permissions import IsAdminUser, IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework import status
from django.contrib.auth import get_user_model

User = get_user_model()
# VIEWS:
# Views handle HTTP requests (GET, POST, etc.) and return responses.
# In APIs, views send/receive JSON data.

@api_view(['POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def logout(request):
    refresh_token = request.data.get("refresh_token")
    if not refresh_token:
        return Response({"error": "refresh_token required"}, status=400)
    try:
        token = RefreshToken(refresh_token)
        token.blacklist()
        return Response({"message": "Logout successful"}, status=200)
    except TokenError:
        return Response({"error": "Invalid refresh token"}, status=400)
    

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    # normalize input
    email = (request.data.get("email") or "").strip().lower()
    password = request.data.get("password") or ""

    if not email or not password:
        return Response({"error": "Email and password are required."}, status=status.HTTP_400_BAD_REQUEST)

    # authenticate using configured backends (email backend or USERNAME_FIELD)
    user = authenticate(request, username=email, password=password)

    if user is None:
        return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

    if not user.is_active:
        return Response({"error": "Account disabled"}, status=status.HTTP_403_FORBIDDEN)

    if not user.is_staff:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    refresh = RefreshToken.for_user(user)
    return Response({
        "access_token": str(refresh.access_token),
        "refresh_token": str(refresh),
        "user": {
            "id": user.id,
            "name": user.first_name,
            "email": user.email,
            "is_staff": user.is_staff
        }
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    user = request.user
    return Response({
        "id": user.id,
        "name": user.first_name or user.username,
        "email": user.email,
        "role": "admin" if user.is_staff else "user",
        "bio": user.bio,
        "permissions": user.permissions,
        "first_login": user.date_joined,
        "last_login": user.last_login
    })


#PUBLIC API
@api_view(['GET'])
def dashboard(request):
    now = timezone.localtime(timezone.now())
    current_month = now.month
    current_year = now.year

    events = Event.objects.filter(
        start_datetime__year=current_year,
        start_datetime__month=current_month
    )

    upcoming_count, ongoing_count, completed_count = 0, 0, 0
    ongoing_events = []

    for event in events:
        start = timezone.localtime(event.start_datetime)
        end = timezone.localtime(event.end_datetime)

        if start > now:
            upcoming_count += 1
        elif start <= now <= end:
            ongoing_count += 1
            ongoing_events.append({
                "id": event.id,
                "title": event.title,
                "venue": event.venue,
                "date": start.strftime("%Y-%m-%d"),
                "time": f"{start.strftime('%I:%M %p')} – {end.strftime('%I:%M %p')}",
                "status": "ongoing",
            })
        else:
            completed_count += 1

    return Response({
        "upcoming_count": upcoming_count,
        "ongoing_count": ongoing_count,
        "completed_count": completed_count,
        "ongoing_events": ongoing_events,
    })

@api_view(['GET'])
def calendar_events(request):
    view_type = request.GET.get('view', 'month')
    now = timezone.now()

    year = int(request.GET.get('year', now.year))
    month = int(request.GET.get('month', now.month))

    events = Event.objects.all()

    if view_type == "month":
        events = events.filter(
            start_datetime__year=year,
            start_datetime__month=month
        )

    elif view_type == "week":
        start_str = request.GET.get('start')

        if start_str:
            start_date = datetime.strptime(start_str, "%Y-%m-%d")
            start_date = timezone.make_aware(start_date)
        else:
            start_date = now

        end_date = start_date + timedelta(days=7)

        events = events.filter(
            start_datetime__date__gte=start_date.date(),
            start_datetime__date__lt=end_date.date()
        )

    serializer = EventSerializer(events, many=True)

    return Response(serializer.data)

@api_view(['GET'])
def calendar_year(request):
    now = timezone.now()
    year = int(request.GET.get('year', now.year))

    events = Event.objects.filter(start_datetime__year=year)

    grouped = {}

    for m in range(1, 13):
        month_events = events.filter(start_datetime__month=m)

        grouped[m] = EventSerializer(month_events, many=True).data

    return Response(grouped)


@api_view(['GET', 'POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([AllowAny])
def get_events(request):

    if request.method == 'GET':
        status_filter = request.GET.get('status')
        search = request.GET.get('search')
        now = timezone.now()

        events = Event.objects.all().order_by("-start_datetime")

        # Status filter
        if status_filter == "upcoming":
            events = events.filter(start_datetime__gt=now)

        elif status_filter == "ongoing":
            events = events.filter(
                start_datetime__lte=now,
                end_datetime__gte=now
            )

        elif status_filter == "completed":
            events = events.filter(end_datetime__lt=now)

        # Search filter
        if search:
            events = events.filter(
                Q(title__icontains=search) |
                Q(venue__icontains=search) |
                Q(program_head__icontains=search) |
                Q(description__icontains=search)
            )

        serializer = EventSerializer(events, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':

        # Must be logged in
        if not request.user.is_authenticated:
            return Response(
                {"error": "Authentication required"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Must be admin
        if not request.user.is_staff:
            return Response(
                {"error": "Admin only"},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = EventSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    
@api_view(['GET', 'PUT', 'DELETE'])
@authentication_classes([JWTAuthentication])
@permission_classes([AllowAny])
def get_event_detail(request, event_id):

    try:
        event = Event.objects.get(pk=event_id)

    except Event.DoesNotExist:
        return Response(
            {"error": "Event not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    # PUBLIC ACCESS
    if request.method == 'GET':
        serializer = EventSerializer(event)
        return Response(serializer.data)

    # AUTH REQUIRED FOR PUT/DELETE
    if not request.user.is_authenticated:
        return Response(
            {"error": "Authentication required"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    # ADMIN ONLY
    if not request.user.is_staff:
        return Response(
            {"error": "Admin only"},
            status=status.HTTP_403_FORBIDDEN
        )

    # UPDATE EVENT
    if request.method == 'PUT':
        serializer = EventSerializer(event, data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # DELETE EVENT
    elif request.method == 'DELETE':
        event.delete()

        return Response(
            {"message": "Event deleted successfully"},
            status=status.HTTP_200_OK
        )



