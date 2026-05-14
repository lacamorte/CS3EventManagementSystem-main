# CS³ Events USTP — Frontend

Brutalist-styled React + Vite event management platform for the Computer Science Student Society.

---

## Folder structure

```
cs3-events-ustp/
├── public/                    # Static assets (favicon, images)
├── src/
│   ├── assets/                # Place logo.png, hero images here
│   ├── components/
│   │   ├── Navbar.jsx         # Sticky top nav (admin vs guest)
│   │   ├── Footer.jsx         # Amber footer
│   │   ├── EventCard.jsx      # Card used in Events Directory grid
│   │   ├── StatusBadge.jsx    # Upcoming / Ongoing / Completed badge
│   │   ├── BarChart.jsx       # Pure-CSS bar chart (dashboard analytics)
│   │   ├── DeliverableItem.jsx# Deliverable row (view & upload)
│   │   └── LoadingSpinner.jsx # Spinner, EmptyState, ErrorMessage
│   ├── layouts/
│   │   └── MainLayout.jsx     # Navbar + Footer shell
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── SignUpPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── EventsDirectoryPage.jsx
│   │   ├── EventDetailPage.jsx
│   │   ├── CreateEventPage.jsx
│   │   ├── EditEventPage.jsx
│   │   ├── CalendarPage.jsx   # Week / Month / Year views
│   │   └── ProfilePage.jsx
│   ├── styles/
│   │   └── index.css          # Global design tokens + utility classes
│   ├── utils/
│   │   ├── api.js             # All API calls (plug in VITE_API_URL)
│   │   └── dateHelpers.js     # Date formatting + calendar grid math
│   ├── App.jsx                # Client-side router
│   └── main.jsx               # React entry point
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── .env.example
```

---

## Quick start

```bash
cp .env.example .env          # edit VITE_API_URL
npm install
npm run dev                   # http://localhost:5173
npm run build                 # production dist/
```

---

## Backend integration (Python / Django / FastAPI)

Set **`VITE_API_URL`** in `.env` to your API base, e.g.:

```
VITE_API_URL=http://localhost:8000/api
```

All API calls are in `src/utils/api.js`. Each function has a JSDoc comment
describing the expected **request body** and **response shape**.

### Required endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/login/` | `{email,password}` → `{access_token,refresh_token,user}` |
| POST | `/auth/logout/` | `{refresh_token}` |
| GET  | `/auth/profile/` | Returns full user object |
| GET  | `/dashboard/` | `{upcoming_count,ongoing_count,completed_count,ongoing_events[]}` |
| GET  | `/events/?status=&search=` | Returns `Event[]` |
| GET  | `/events/:id/` | Returns single `Event` |
| POST | `/events/` | `FormData` → creates event |
| PUT  | `/events/:id/` | `FormData` → updates event |
| DELETE | `/events/:id/` | 204 no content |
| GET  | `/calendar/?year=&month=` | `CalendarEvent[]` |
| GET  | `/calendar/year/?year=` | `{ [monthNum]: CalendarEvent[] }` |

### Event object shape

```json
{
  "id": 1,
  "title": "CS180: Student Research Colloquium",
  "status": "upcoming",
  "date": "2026-03-09",
  "time": "1:00 PM – 5:00 PM",
  "venue": "ICT AVR",
  "description": "...",
  "program_head": "Nathaniel Ross Beatisula",
  "image": "https://your-cdn.com/event1.jpg",
  "program_design_url": null,
  "published_materials_url": null,
  "event_poster_url": null,
  "line_budget_url": null,
  "created_at": "2026-01-10T08:00:00Z",
  "updated_at": "2026-01-10T08:00:00Z"
}
```

### Auth tokens
JWT tokens are stored in `localStorage` as `access_token` / `refresh_token`.
Every request that requires auth will send `Authorization: Bearer <token>`.
A 401 response automatically clears tokens and reloads the page.

---

## Design system

| Token | Value |
|-------|-------|
| `--amber` | `#FAA32B` |
| `--teal` | `#01BBD6` |
| `--navy` | `#237194` |
| `--red` | `#D32F2F` |
| Font primary | Chakra Petch |
| Font secondary | Space Grotesk |

All CSS variables are in `src/styles/index.css`.
