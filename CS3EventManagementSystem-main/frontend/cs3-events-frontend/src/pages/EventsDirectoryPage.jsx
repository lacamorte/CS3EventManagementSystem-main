import { useEffect, useState, useMemo } from "react";
import { Search } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import EventCard from "../components/EventCard";
import { LoadingSpinner, EmptyState, ErrorMessage } from "../components/LoadingSpinner";
import { events } from "../utils/api";

const FILTERS = ["all", "upcoming", "ongoing", "completed"];

/**
 * EventsDirectoryPage
 * API: GET /events/?status=&search=
 */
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
  },
];

export default function EventsDirectoryPage({ onNavigate, isAdmin }) {
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [filter, setFilter]       = useState("all");
  const [search, setSearch]       = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await events.getAll();
        setAllEvents(data ?? []);
      } catch (e) {
        setError(e.message || "Failed to load events.");
        setAllEvents([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    let list = allEvents;
    if (filter !== "all") list = list.filter((e) => e.status === filter);
    if (search.trim())    list = list.filter((e) =>
      e.title.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [allEvents, filter, search]);

  const activeStyle = { background: "var(--amber)"};
  const inactiveStyle = { background: "var(--white)", boxShadow: "3px 3px 0 var(--amber)" };

  return (
    <MainLayout activePage="events" onNavigate={onNavigate} isAdmin={isAdmin}>
      <div style={{ maxWidth: 1310, margin: "0 auto", padding: "36px 24px" }}>
        {/* ── Header ──────────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: 16, marginBottom: 18 }}>
          <h1 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 54,
            letterSpacing: "0.02em", lineHeight: 1 }}>
            EVENTS DIRECTORY
          </h1>
          {/* Search */}
          <div style={{ position: "relative" }}>
            <Search size={15} style={{ position: "absolute", left: 10, top: "50%",
              transform: "translateY(-50%)", color: "#999" }} />
            <input type="text" placeholder="Search Events..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "10px 14px 10px 36px", border: "2px solid var(--black)", borderRadius: 8,
                fontFamily: "var(--font-primary)", fontSize: 14, width: 240, outline: "none",
                boxShadow: "4px 4px 0 var(--amber)", background: "var(--white)" }} />
          </div>
        </div>

        {/* ── Filter Tabs ──────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
          {FILTERS.map((f) => (
            <button key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "5px 20px",
                border: "2px solid var(--black)",
                borderRadius: 6,
                fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 13,
                textTransform: "uppercase", letterSpacing: "0.06em",
                cursor: "pointer", transition: "all 0.12s",
                onMouseEnter: (e) => { e.currentTarget.style.background = "color-mix(in srgb, var(--amber) 80%, var(--white))"; },
                onMouseLeave: (e) => { e.currentTarget.style.background = filter === f ? "var(--amber)" : "var(--white)"; },
                ...(filter === f ? activeStyle : inactiveStyle),
              }}>
              {f.toUpperCase()}
            </button>
          ))}
        </div>
        <div style={{ borderBottom: "4px solid var(--black)", marginBottom: 30 }} />

        {/* ── Content ──────────────────────────────────────────── */}
        {loading && <LoadingSpinner />}
        <ErrorMessage message={error} />

        {!loading && (
          filtered.length === 0
            ? <EmptyState message="No events found" />
            : (
              <div style={{ display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
                {filtered.map((ev) => (
                  <EventCard key={ev.id} event={ev}
                    onClick={() => onNavigate("event-detail", ev.id)} />
                ))}
              </div>
            )
        )}
      </div>
    </MainLayout>
  );
}
