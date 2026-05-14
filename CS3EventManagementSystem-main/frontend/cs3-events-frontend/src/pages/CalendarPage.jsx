import { useEffect, useState, useMemo } from "react";
import { Search } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import { LoadingSpinner, ErrorMessage } from "../components/LoadingSpinner";
import { calendar } from "../utils/api";
import {
  MONTHS, DAYS_SHORT,
  buildMonthGrid, buildWeekDays,
  toISODate, isSameDay, formatDisplay,
} from "../utils/dateHelpers";

const VIEWS = ["WEEK", "MONTH", "YEAR"];

const MOCK_CALENDAR_EVENTS = [
  {
    id: 101,
    title: "CS³ Coding Jam",
    status: "upcoming",
    date: "2026-05-12",
    time: "10:00 AM",
    venue: "Room 301",
    description: "A collaborative coding day with mentors and refreshments.",
    month: 5,
  },
  {
    id: 102,
    title: "Design Sprint",
    status: "ongoing",
    date: "2026-05-08",
    time: "1:00 PM",
    venue: "Lab B",
    description: "Creative teams work on fast design prototypes.",
    month: 5,
  },
  {
    id: 103,
    title: "Guest Lecture",
    status: "upcoming",
    date: "2026-05-18",
    time: "3:30 PM",
    venue: "Main Hall",
    description: "Industry speaker presents on future technology.",
    month: 5,
  },
  {
    id: 104,
    title: "Team Hackathon",
    status: "completed",
    date: "2026-04-25",
    time: "9:00 AM",
    venue: "Workspace 2",
    description: "A day-long event for rapid prototyping.",
    month: 4,
  },
];

const MOCK_YEAR_EVENTS = {
  1: [],
  2: [],
  3: [],
  4: [MOCK_CALENDAR_EVENTS[3]],
  5: [MOCK_CALENDAR_EVENTS[0], MOCK_CALENDAR_EVENTS[1], MOCK_CALENDAR_EVENTS[2]],
  6: [],
  7: [],
  8: [],
  9: [],
  10: [],
  11: [],
  12: [],
};

/**
 * CalendarPage — three switchable views (Week / Month / Year).
 * APIs:
 *   MONTH/WEEK: GET /calendar/?year=&month=   → CalendarEvent[]
 *   YEAR:       GET /calendar/year/?year=     → { [month]: CalendarEvent[] }
 */
export default function CalendarPage({ onNavigate, isAdmin }) {
  const today = new Date();
  const [view,       setView]       = useState("MONTH");
  const [currentDate,setCurrent]    = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [events,     setEvents]     = useState([]);        // month/week events
  const [yearEvents, setYearEvents] = useState({});        // year-view events keyed by 1-indexed month
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");
  const [search,     setSearch]     = useState("");

  const year  = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1; // 1-indexed

  /* ── Fetch data whenever view / date changes ─────────────── */
  useEffect(() => {
    (async () => {
      setLoading(true); setError("");
      try {
        if (view === "YEAR") {
          const data = await calendar.getYear(year);
          setYearEvents(data ?? {});
        } else {
          const data = await calendar.getEvents(year, month);
          setEvents(data ?? []);
        }
      } catch (e) {
        setError(e.message || "Failed to load calendar events.");
        if (view === "YEAR") {
          setYearEvents({});
        } else {
          setEvents([]);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [view, year, month]);

  /* ── Navigation helpers ──────────────────────────────────── */
  const goBack = () => {
    setCurrent((d) => {
      if (view === "YEAR")  return new Date(d.getFullYear() - 1, d.getMonth(), 1);
      if (view === "MONTH") return new Date(d.getFullYear(), d.getMonth() - 1, 1);
      // WEEK: go back 7 days
      const nd = new Date(d); nd.setDate(nd.getDate() - 7); return nd;
    });
  };
  const goForward = () => {
    setCurrent((d) => {
      if (view === "YEAR")  return new Date(d.getFullYear() + 1, d.getMonth(), 1);
      if (view === "MONTH") return new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const nd = new Date(d); nd.setDate(nd.getDate() + 7); return nd;
    });
  };
  const goToday = () => setCurrent(new Date(today.getFullYear(), today.getMonth(), 1));

  /* ── Label shown in header ───────────────────────────────── */
  const periodLabel = view === "YEAR"
    ? String(year)
    : view === "MONTH"
      ? MONTHS[month - 1].toUpperCase()
      : `${MONTHS[month - 1].toUpperCase()}`;

  /* ── Filtered events (search) ────────────────────────────── */
  const filteredEvents = useMemo(() => {
    if (!search.trim()) return events;
    return events.filter((e) =>
      e.title.toLowerCase().includes(search.toLowerCase()));
  }, [events, search]);

  /* ── Events keyed by ISO date string for fast lookup ─────── */
  const eventsByDate = useMemo(() => {
    const map = {};
    filteredEvents.forEach((ev) => {
      const key = ev.date; // expected "YYYY-MM-DD"
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    });
    return map;
  }, [filteredEvents]);

  return (
    <MainLayout activePage="calendar" onNavigate={onNavigate} isAdmin={isAdmin}>
      <div style={{ maxWidth: 1300, margin: "0 auto", padding: "36px 24px" }}>
        {/* ── Page title row ─────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center",
          justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
          <h1 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 60,
            letterSpacing: "0.02em", lineHeight: 1 }}>CALENDAR</h1>
          {/* Search */}
          <div style={{ position: "relative" }}>
            <Search size={15} style={{ position: "absolute", left: 14, top: "50%",
              transform: "translateY(-50%)", color: "#999" }} />
            <input type="text" placeholder="Search Events..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "10px 14px 10px 36px", border: "2px solid var(--black)", borderRadius: "10px",
                fontFamily: "var(--font-primary)", fontSize: 14, width: 220, outline: "none",
                boxShadow: "4px 4px 0 var(--amber)", background: "var(--white)" }} />
          </div>
        </div>

        {/* ── Controls row ───────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center",
          justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
          {/* Prev / Today / Next + period label */}
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <NavBtn label="<" onClick={goBack} />
            <NavBtn label="TODAY" onClick={goToday} />
            <NavBtn label=">" onClick={goForward} />
            <div style={{ background: "var(--amber)", border: "2px solid var(--black)", borderRadius: "6px",
              padding: "6px 14px", marginLeft: 12,
              fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 15 }}>
              {periodLabel}
            </div>
          </div>

          {/* View switcher */}
          <div style={{ display: "flex", gap: 0 }}>
            {VIEWS.map((v) => (
              <button key={v} onClick={() => setView(v)}
                style={{
                  padding: "8px 18px",
                  border: "2px solid var(--black)",
                  borderRadius: 6,
                  marginLeft: -2,
                  background: view === v ? "var(--amber)" : "var(--white)",
                  fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 13,
                  cursor: "pointer", textTransform: "uppercase",
                  transition: "all 0.12s",
                
                }}>
                {v}
              </button>
            ))}
          </div>
        </div>

        <div style={{ borderBottom: "5px solid var(--black)", marginBottom: 20 }} />

        {loading && <LoadingSpinner />}
        <ErrorMessage message={error} />

        {!loading && (
          <>
            {view === "MONTH" && <MonthView year={year} month={month}
              eventsByDate={eventsByDate} today={today}
              onEventClick={(id) => onNavigate("event-detail", id)} />}
            {view === "WEEK"  && <WeekView  currentDate={currentDate}
              eventsByDate={eventsByDate} today={today}
              onEventClick={(id) => onNavigate("event-detail", id)} />}
            {view === "YEAR"  && <YearView  year={year} yearEvents={yearEvents}
              onMonthClick={(m) => { setCurrent(new Date(year, m - 1, 1)); setView("MONTH"); }} />}
          </>
        )}
      </div>
    </MainLayout>
  );
}

/* ── Navigation button ─────────────────────────────────────── */
function NavBtn({ label, onClick }) {
  return (
    <button onClick={onClick}
      style={{ padding: "8px 14px", border: "2px solid var(--black)", borderRadius: 6,
        background: "var(--white)", fontFamily: "var(--font-primary)",
        boxShadow: "3px 3px 0 var(--amber)",
        fontWeight: 700, fontSize: 13, cursor: "pointer",
        transition: "background 0.12s" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "#FFF3DA"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "var(--white)"; }}>
      {label}
    </button>
  );
}

/* ── Event chip inside calendar cell ──────────────────────── */
function EventChip({ event, onClick }) {
  return (
    <span className={`cal-event-chip ${event.status}`}
      onClick={(e) => { e.stopPropagation(); onClick(event.id); }}
      title={event.title}>
      {event.title}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════
   MONTH VIEW
════════════════════════════════════════════════════════════ */
function MonthView({ year, month, eventsByDate, today, onEventClick }) {
  const cells = buildMonthGrid(year, month);

  return (
    <div style={{ border: "2px solid var(--black)", overflow: "hidden" }}>
      {/* Day headers */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)" }}>
        {DAYS_SHORT.map((d) => (
          <div key={d} style={{ padding: "10px 8px", borderBottom: "2px solid var(--black)",
            borderRight: "1px solid var(--black)", textAlign: "center",
            background: "var(--white)", fontFamily: "var(--font-primary)",
            fontWeight: 700, fontSize: 12, textTransform: "uppercase" }}>
            {d}
          </div>
        ))}
      </div>

      {/* Weeks */}
      {Array.from({ length: cells.length / 7 }, (_, wk) => (
        <div key={wk} style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)" }}>
          {cells.slice(wk * 7, wk * 7 + 7).map((cell, ci) => {
            const isToday = cell.date && isSameDay(cell.date, today);
            const key     = cell.date ? toISODate(cell.date) : `pad-${wk}-${ci}`;
            const dayEvts = eventsByDate[key] ?? [];
            return (
              <div key={key}
                className={`cal-cell${isToday ? " today" : ""}${!cell.currentMonth ? " other-month" : ""}`}
                style={{ borderRight: "1px solid var(--black)", minHeight: 90 }}>
                <div style={{ fontFamily: "var(--font-primary)", fontWeight: isToday ? 700 : 400,
                  fontSize: 14, marginBottom: 6,
                  background: isToday ? "var(--black)" : "transparent",
                  color: isToday ? "var(--white)" : "inherit",
                  display: "inline-block", width: 24, height: 24,
                  lineHeight: "24px", textAlign: "center" }}>
                  {cell.day}
                </div>
                {dayEvts.map((ev) => (
                  <EventChip key={ev.id} event={ev} onClick={onEventClick} />
                ))}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   WEEK VIEW
════════════════════════════════════════════════════════════ */
function WeekView({ currentDate, eventsByDate, today, onEventClick }) {
  const days = buildWeekDays(currentDate);

  return (
    <div style={{ border: "2px solid var(--black)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)" }}>
        {days.map((d, i) => {
          const key    = toISODate(d);
          const isToday = isSameDay(d, today);
          const evts   = eventsByDate[key] ?? [];
          return (
            <div key={i} style={{ borderRight: i < 6 ? "1px solid var(--black)" : "none",
              minHeight: 320, padding: 10,
              background: isToday ? "#fffbe6" : "var(--white)",
              borderTop: isToday ? "3px solid var(--amber)" : undefined }}>
              {/* Day number */}
              <div style={{ fontFamily: "var(--font-primary)", fontWeight: 700,
                fontSize: 16, marginBottom: 8 }}>
                {d.getDate()}
              </div>
              {evts.map((ev) => (
                <div key={ev.id}
                  onClick={() => onEventClick(ev.id)}
                  style={{ background: ev.status === "upcoming" ? "var(--amber)"
                    : ev.status === "ongoing" ? "var(--teal)" : "#888",
                    border: "2px solid var(--black)", padding: "6px 8px", marginBottom: 6,
                    cursor: "pointer", boxShadow: "2px 2px 0 var(--black)" }}>
                  <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700,
                    fontSize: 11, textTransform: "uppercase",
                    color: ev.status === "ongoing" ? "var(--white)" : "var(--black)" }}>
                    {ev.title}
                  </p>
                  {ev.time && (
                    <p style={{ fontFamily: "var(--font-secondary)", fontSize: 10, marginTop: 2,
                      color: ev.status === "ongoing" ? "#eee" : "#333" }}>
                      🕐 {ev.time}
                    </p>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   YEAR VIEW
════════════════════════════════════════════════════════════ */
function YearView({ year, yearEvents, onMonthClick }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
      {MONTHS.map((name, idx) => {
        const monthNum = idx + 1;
        const evts     = yearEvents[monthNum] ?? [];
        const visible  = evts.slice(0, 4);
        const extra    = evts.length - 4;

        return (
          <div key={name}
            onClick={() => onMonthClick(monthNum)}
            style={{ border: "3px solid var(--black)", padding: "14px 16px",
              cursor: "pointer", background: "var(--white)",
              boxShadow: "4px 4px 0 var(--amber)",
              transition: "transform 0.12s, box-shadow 0.12s" }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translate(-2px,-2px)"; e.currentTarget.style.boxShadow = "6px 6px 0 var(--amber)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "4px 4px 0 var(--amber)"; }}>
            <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 14,
              textTransform: "uppercase", marginBottom: 8, paddingBottom: 6,
              borderBottom: "2px solid var(--black)" }}>
              {name.toUpperCase()}
            </p>
            {visible.map((ev) => (
              <p key={ev.id}
                style={{ fontFamily: "var(--font-secondary)", fontSize: 12, color: "#333",
                  marginBottom: 3 }}>
                • {ev.title}
              </p>
            ))}
            {extra > 0 && (
              <p style={{ fontFamily: "var(--font-secondary)", fontSize: 12,
                color: "var(--navy)", fontWeight: 600 }}>
                +{extra} more
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
