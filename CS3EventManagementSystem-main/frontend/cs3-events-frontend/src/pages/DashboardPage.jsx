import { useEffect, useState } from "react";
import { CalendarDays, Clock, MapPin, TrendingUp } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import BarChart from "../components/BarChart";
import { LoadingSpinner, ErrorMessage } from "../components/LoadingSpinner";
import { dashboard } from "../utils/api";
import { formatDisplay } from "../utils/dateHelpers";

/**
 * DashboardPage
 * API: GET /dashboard/ → { upcoming_count, ongoing_count, completed_count, ongoing_events }
 */
export default function DashboardPage({ onNavigate, isAdmin }) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await dashboard.getStats();
        setData(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const chartData = data
    ? [
        { label: "Upcoming", value: data.upcoming_count  ?? 0, color: "var(--amber)" },
        { label: "Ongoing",  value: data.ongoing_count   ?? 0, color: "var(--black)" },
        { label: "Past",     value: data.completed_count ?? 0, color: "var(--amber)" },
      ]
    : [];

  return (
    <MainLayout activePage="dashboard" onNavigate={onNavigate} isAdmin={isAdmin}>
      <div style={{ maxWidth: 1300, margin: "0 auto", padding: "36px 24px" }}>
        {/* Page heading */}
        <h1 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 80,
          letterSpacing: "0.02em", lineHeight: 1, marginBottom: 0,
          fontVariant: "all-small-caps" }}>
          DASHBOARD
        </h1>
        <p style={{ fontFamily: "var(--font-secondary)", fontSize: 20, fontWeight: 500,
          color: "#000", marginBottom: 30 }}>
          {isAdmin ? "Welcome back, Authorized user!" : "Welcome, Guest user!"}
        </p>

        {loading && <LoadingSpinner />}
        <ErrorMessage message={error} />

        {!loading && !error && data && (
          <>
            {/* ── Stat Cards ─────────────────────────────────── */}
            <div className="stat-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 20, marginBottom: 32 }}>
              <StatCard label="UPCOMING"  value={data.upcoming_count ?? 0}  bg="var(--navy)" />
              <StatCard label="ONGOING"   value={data.ongoing_count ?? 0}   bg="var(--amber)" />
              <StatCard label="COMPLETED" value={data.completed_count ?? 0} bg="var(--teal)" />
            </div>

            {/* ── Bottom two panels ──────────────────────────── */}
            <div className="split-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              {/* Analytics */}
              <div className="panel" style={{ padding: 28, border: "3px solid var(--black)", borderRadius: "8px", boxShadow: "10px 10px 0 var(--amber)" }}>
                <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 28,
                  textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 18 }}>
                  EVENT ANALYTICS
                </p>
                <div style={{ height: 240 }}>
                  <BarChart data={chartData} />
                </div>
              </div>

              {/* Ongoing Events */}
              <div className="panel" style={{ display: "flex", flexDirection: "column", padding: 28, border: "3px solid var(--black)", borderRadius: "10px", boxShadow: "10px 10px 0 var(--amber)" }}>
                <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 28,
                  textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 18 }}>
                  ONGOING EVENTS
                </p>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
                  {(data.ongoing_events ?? []).length === 0 ? (
                    <p style={{ color: "#aaa", fontFamily: "var(--font-secondary)", fontSize: 13 }}>
                      No ongoing events.
                    </p>
                  ) : (
                    (data.ongoing_events ?? []).map((ev) => (
                      <OngoingEventRow key={ev.id} event={ev} onClick={() => onNavigate("event-detail", ev.id)} />
                    ))
                  )}
                </div>
                <button className="btn-ghost"
                  onClick={() => onNavigate("events")}
                  style={{ marginTop: 16, width: "100%", justifyContent: "center" }}>
                  VIEW ALL EVENTS
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}

function StatCard({ label, value, bg }) {
  const textColor = bg === "var(--amber)" ? "var(--black)" : "var(--black)";
  return (
    <div style={{ 
      background: bg, 
      border: "3px solid var(--black)", 
      borderRadius: "8px",
      boxShadow: "8px 8px 0 var(--amber)", 
      padding: "25px 30px",
      transition: "transform 0.15s",
      cursor: "pointer",
    }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "color-mix(in srgb, " + bg + " 80%, #fff)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = bg;
      }}
    >
      <p style={{ fontFamily: "var(--font-secondary)", fontWeight: 700, fontSize: 20,
        letterSpacing: "0.1em", color: textColor, marginBottom: 8,
        textTransform: "uppercase" }}>{label}</p>
      <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 40,
        color: textColor, lineHeight: 1 }}>{value}</p>
    
    </div>
  );
}

function OngoingEventRow({ event, onClick }) {
  return (
    <div style={{ display: "flex", gap: 14, alignItems: "flex-start",
      padding: 12, border: "2px solid #e0e0e0", cursor: "pointer" }}
      onClick={onClick}>
      {event.image && (
        <img src={event.image} alt={event.title}
          style={{ width: 90, height: 60, objectFit: "cover",
            border: "2px solid var(--black)", flexShrink: 0 }}
          onError={(e) => { e.target.style.display = "none"; }}
        />
      )}
      <div style={{ flex: 1 }}>
        <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 13,
          textTransform: "uppercase", lineHeight: 1.2, marginBottom: 6 }}>{event.title}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "3px 10px" }}>
          <MiniMeta Icon={CalendarDays} text={formatDisplay(event.date)} />
          <MiniMeta Icon={Clock}        text={event.time} />
          <MiniMeta Icon={MapPin}       text={event.venue} />
        </div>
      </div>
    </div>
  );
}

function MiniMeta({ Icon, text }) {
  if (!text) return null;
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 4,
      fontFamily: "var(--font-primary)", fontSize: 11, fontWeight: 600,
      color: "#555", textTransform: "uppercase" }}>
      <Icon size={11} strokeWidth={2.5} />{text}
    </span>
  );
}
