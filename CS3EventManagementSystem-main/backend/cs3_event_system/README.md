# CS³ Events USTP — Backend
Django REST Framework backend powering the CS³ Events platform.

---
```
## Folder structure
cs3-events-backend/
├── events/
│   ├── models.py        # Event model (with file validations)
│   ├── serializers.py   # EventSerializer (date/time formatting, file URLs)
│   ├── views.py         # CRUD: dashboard, calendar endpoints
│   ├── urls.py          # Routes for events, dashboard, calendar
├── settings.py          # Django settings (MEDIA, REST framework)
└── manage.py
```
---

## Features
- Event CRUD (create, read, update, delete)
- Dashboard stats (upcoming, ongoing, completed)
- Calendar views (week, month, year)
- File uploads (images ≤ 5 MB, any file ≤ 10 MB)

---

## Models
### Event
- **title** — name of the event  
- **venue** — location  
- **description** — event details  
- **start_datetime / end_datetime** — schedule  
- **program_head** — person in charge  

**File uploads:**
- program_design (Any file ≤ 10 MB)   
- event_poster (Image ≤ 5 MB)  
- line_item_budget (Any file ≤ 10 MB)   
- publication_materials (Any file ≤ 10 MB)  

**Validation ensures:**
- End date must be after start date  
- File size limits are enforced  

---

## Serializers
### EventSerializer
- Maps backend fields → frontend‑friendly JSON (`title`, `venue`, `date`, `time`, `status`)  
- Returns file URLs (`program_design_url`, `event_poster_url`, etc.)  
- Validates that `end_datetime > start_datetime`  

---

## API Endpoints
### Events
- `GET /events/` → List all events  
- `GET /events/:id/` → Retrieve single event  
- `POST /events/` → Create event  
- `PUT /events/:id/` → Update event  
- `DELETE /events/:id/` → Delete event  

### Dashboard
- `GET /dashboard/` → Returns counts of upcoming, ongoing, completed events  

### Calendar
- `GET /calendar/?year=&month=` → Events for a given month  
- `GET /calendar/year/?year=` → Events grouped by month for a year  
- `GET /calendar/?view=week&start=YYYY-MM-DD` → Events for a week  

---

## Notes
- Configure `MEDIA_URL` and `MEDIA_ROOT` in `settings.py` to serve uploaded files.  
- Use `EventSerializer` in views to ensure consistent JSON output.  
- Validation runs both at the model level (`clean()`) and serializer level (`validate()`).  

---
## Create Input:
```json
{
  "title": "Team Watching",
  "venue": "CITC ICT-AVR-890",
  "description": "Play meeting",
  "start_datetime": "2026-05-12T12:00:00",
  "end_datetime": "2026-05-13T13:30:00",
  "program_head": "Jane Doe"
}
```
---

## Example Response
```json
{
  "id": 4,
  "title": "Team Watching",
  "status": "ongoing",
  "start_datetime": "2026-05-12T12:00:00+08:00",
  "end_datetime": "2026-05-13T13:30:00+08:00",
  "date": "2026-05-12",
  "time": "12:00 PM – 1:30 PM",
  "venue": "CITC ICT-AVR-890",
  "description": "Play meeting",
  "program_head": "Jane Doe",
  "image": null,
  "program_design_url": null,
  "published_materials_url": null,
  "event_poster_url": null,
  "line_budget_url": null,
  "created_at": "2026-05-12T12:29:33.805755+08:00",
  "updated_at": "2026-05-12T12:29:33.806201+08:00"
}
```

