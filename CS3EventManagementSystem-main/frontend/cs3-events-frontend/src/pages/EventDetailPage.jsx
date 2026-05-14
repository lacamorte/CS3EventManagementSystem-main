import { useEffect, useState } from "react";
import { CalendarDays, Clock, MapPin, User, Edit2, Trash2, ArrowLeft, Download } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import StatusBadge from "../components/StatusBadge";
import DeliverableItem from "../components/DeliverableItem";
import { LoadingSpinner, ErrorMessage } from "../components/LoadingSpinner";
import { events } from "../utils/api";
import { formatDisplay } from "../utils/dateHelpers";

const MOCK_EVENTS = [
  {
    id: 1,
    title: "CS³ Launch Event",
    status: "upcoming",
    date: "2026-06-01",
    time: "10:00 AM",
    venue: "Main Auditorium",
    description: "A special launch event showcasing the latest CS³ programs and speakers.",
    image: "https://placehold.co/600x400/ffda7e/000?text=Launch+Event",
    program_head: "Dr. Alice Green",
    program_design_url: "https://example.com/program-design.pdf",
    published_materials_url: "https://example.com/materials.pdf",
    event_poster_url: "https://example.com/poster.pdf",
    line_budget_url: "https://example.com/budget.pdf",
  },
  {
    id: 2,
    title: "Creative Coding Workshop",
    status: "ongoing",
    date: "2026-05-08",
    time: "2:00 PM",
    venue: "Room 204",
    description: "Hands-on coding session for designers and developers.",
    image: "https://placehold.co/600x400/8b8ef7/000?text=Workshop",
    program_head: "James Patel",
    program_design_url: "https://example.com/program-design.pdf",
    published_materials_url: "https://example.com/materials.pdf",
    event_poster_url: "https://example.com/poster.pdf",
    line_budget_url: "https://example.com/budget.pdf",
  },
  {
    id: 3,
    title: "Project Showcase",
    status: "ongoing",
    date: "2026-05-09",
    time: "11:00 AM",
    venue: "Expo Hall",
    description: "See student project demos and network with presenters.",
    image: "https://placehold.co/600x400/74c69d/000?text=Showcase",
    program_head: "Samantha Lee",
    program_design_url: "https://example.com/program-design.pdf",
    published_materials_url: "https://example.com/materials.pdf",
    event_poster_url: "https://example.com/poster.pdf",
    line_budget_url: "https://example.com/budget.pdf",
  },
  {
    id: 4,
    title: "Networking Night",
    status: "completed",
    date: "2026-04-28",
    time: "6:00 PM",
    venue: "Lobby Lounge",
    description: "Meet speakers, students, and collaborators after the day's sessions.",
    image: "https://placehold.co/600x400/ff6b6b/000?text=Networking",
    program_head: "Melanie Fox",
    program_design_url: "https://example.com/program-design.pdf",
    published_materials_url: "https://example.com/materials.pdf",
    event_poster_url: "https://example.com/poster.pdf",
    line_budget_url: "https://example.com/budget.pdf",
  },
];

/**
 * EventDetailPage — full event detail (admin gets EDIT + DELETE, guest gets read-only).
 * API: GET /events/:id/
 */
export default function EventDetailPage({ eventId, onNavigate, isAdmin }) {
  const [event,   setEvent]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [deleting,setDeleting]= useState(false);

  useEffect(() => {
    const eventIdNum = Number(eventId);
    if (!eventIdNum) {
      setError("No event selected.");
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const data = await events.getById(eventIdNum);
        setEvent(data);
      } catch (e) {
        setError(e.message || "Failed to load event.");
      } finally {
        setLoading(false);
      }
    })();
  }, [eventId]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this event? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await events.delete(eventId);
      onNavigate("events");
    } catch (e) {
      setError(e.message);
      setDeleting(false);
    }
  };

  const filterTabs = ["all", "upcoming", "ongoing", "completed"];

  const activeStyle = {
  background: "var(--amber)",
  boxShadow: "0px 0px 0 var(--amber)",
  transform: "translate(2px,2px)",
};

const inactiveStyle = {
  background: "var(--white)",
  boxShadow: "4px 4px 0 var(--amber)",
  transform: "translate(0px,0px)",
};

  return (
    <MainLayout activePage="events" onNavigate={onNavigate} isAdmin={isAdmin}>
      <div style={{ maxWidth: 1300, margin: "0 auto", padding: "36px 24px" }}>
        {/* ── Breadcrumb header row ───────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 16, marginBottom: 18 }}>
          <h1 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 54,
            letterSpacing: "0.02em", lineHeight: 1 }}>
            EVENTS DIRECTORY
          </h1>
        </div>

        {/* ── Filter tab row (with BACK) ───────────────────────── */}
        <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
          {filterTabs.map((f) => { const isActive = event?.status === f;
            return <button key={f}
            onClick={() => setFilter(f)}
              style={{ padding: "0px 18px", border: "2px solid var(--black)", borderRadius: 6,
                background: isActive ? "var(--amber)" : "var(--white)",
                boxShadow: isActive ? "0px 0px 0 var(--amber)" : "4px 4px 0 var(--amber)",
                transform: isActive ? "translate(2px,2px)" : "translate(0px,0px)",
                cursor: "pointer", 
                fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 13,
                textTransform: "uppercase", letterSpacing: "0.06em", transition: "all 0.12s",
              
              }}
                onMouseEnter={(e) => {
                  e.target.style.background = "var(--amber)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "var(--white)";
                }}
              onClick={() => onNavigate("events")}>
              {f.toUpperCase()}
            </button>
          })}
          <button
            onClick={() => onNavigate("events")}
            style={{ padding: "6px 18px", border: "2px solid var(--black)", borderRadius: 6, boxShadow: "4px 4px 0 var(--amber)",
              background: "var(--white)", fontFamily: "var(--font-primary)", fontWeight: 700,
              fontSize: 13, textTransform: "uppercase", cursor: "pointer",
              background: "var(--white)", fontFamily: "var(--font-primary)", fontWeight: 700,
              fontSize: 13, textTransform: "uppercase", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 6 }}>
            <ArrowLeft size={14} strokeWidth={2.5} /> BACK TO EVENTS
          </button>
        </div>
        <div style={{ borderBottom: "3px solid var(--black)", marginBottom: 28 }} />

        {loading && <LoadingSpinner />}
        <ErrorMessage message={error} />

        {!loading && event && (
          <div className="split-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
            {/* ── Left column ───────────────────────────────── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Image + title */}
              <div style={{ border: "3px solid var(--black)", borderRadius: 10, background: "var(--white)",
                boxShadow: "7px 7px 0 var(--amber)", overflow: "hidden" }}>
                <img src={event.image || "https://placehold.co/600x320/e0e0e0/666?text=No+Image"}
                  alt={event.title}
                  style={{ width: "100%", height: 290, objectFit: "cover", display: "block",
                    borderBottom: "3px solid var(--black)" }}
                  onError={(e) => { e.target.src = "https://placehold.co/600x280/e0e0e0/666?text=No+Image"; }} />
                <div style={{ padding: "16px 18px", display: "flex",
                  alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                  <h2 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 25,
                    textTransform: "uppercase", lineHeight: 1.9, flex: 1 }}>
                    {event.title}
                  </h2>
                  <StatusBadge status={event.status} />
                </div>
              </div>

              {/* Event Details card */}
              <div style={{ border: "3px solid var(--black)", borderRadius: 10, background: "var(--white)",
                boxShadow: "7px 7px 0 var(--amber)", background: "var(--amber)", padding: 30 }}>
                <p className="section-title">EVENT DETAILS</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px 2px" }}>
                  <DetailField Icon={CalendarDays} label="DATE"   value={formatDisplay(event.date)} />
                  <DetailField Icon={MapPin}       label="LOCATION" value={event.venue} />
                  <DetailField Icon={Clock}        label="TIME"   value={event.time} />
                  <DetailField Icon={User}         label="PROGRAM HEAD" value={event.program_head} />
                </div>
              </div>
            </div>

            {/* ── Right column ──────────────────────────────── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* About */}
              <div className="panel">
                <p className="section-title">ABOUT THIS EVENT</p>
                <p style={{ fontFamily: "var(--font-secondary)", fontSize: 14, lineHeight: 1.65,
                  color: "#333" }}>
                  {event.description || "No description provided."}
                </p>
              </div>

              {/* Deliverables */}
              <div className="panel">
                <p className="section-title">EVENT DELIVERABLES</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <DeliverableItem label="PROGRAM DESIGN"     url={event.program_design_url} />
                  <DeliverableItem label="PUBLISHED MATERIALS" url={event.published_materials_url} />
                  <DeliverableItem label="EVENT POSTER"       url={event.event_poster_url} />
                  <DeliverableItem label="LINE BUDGET"        url={event.line_budget_url} />
                </div>
              </div>

              {/* Admin actions */}
              {isAdmin && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <button className="btn-primary"
                    onClick={() => onNavigate("edit-event", event.id)}
                    style={{ justifyContent: "center" }}>
                    <Edit2 size={16} /> EDIT EVENT
                  </button>
                  <button className="btn-danger"
                    onClick={handleDelete} disabled={deleting}
                    style={{ justifyContent: "center" }}>
                    <Trash2 size={16} /> {deleting ? "DELETING…" : "DELETE EVENT"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

function DetailField({ Icon, label, value }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
        <Icon size={14} strokeWidth={2.5} />
        <span style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 12,
          textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>
      </div>
      <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "#333",
        paddingLeft: 20 }}>{value || "—"}</p>
    </div>
  );
}
