import { CalendarDays, Clock, MapPin } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDisplay } from "../utils/dateHelpers";

/**
 * EventCard — used in the Events Directory grid.
 * Shows event image, status badge, title, date/time/venue, and description excerpt.
 * @param {object}   event   - Event object from the API
 * @param {function} onClick - Called when the card is clicked
 */
export default function EventCard({ event, onClick }) {
  return (
    <div className="event-card" onClick={onClick} role="button" tabIndex={0}
      style={{ cursor: "pointer" }}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}>
      {/* Cover image */}
      <div style={{ position: "relative", overflow: "hidden" }}>
        <img
          src={event.image || "/placeholder-event.jpg"}
          alt={event.title}
          style={{ width: "100%", height: 200, objectFit: "cover", display: "block", borderBottom: "3px solid #000" }}
          onError={(e) => { e.target.src = "https://placehold.co/400x200/e0e0e0/666?text=No+Image"; }}
        />
        {/* Status badge — top right */}
        <div style={{ position: "absolute", top: 10, right: 10 }}>
          <StatusBadge status={event.status} />
        </div>
      </div>

      {/* Card body */}
      <div style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
        <h3 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 16,
          textTransform: "uppercase", lineHeight: 1.25, color: "var(--black)" }}>
          {event.title}
        </h3>

        {/* Meta rows */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <MetaRow Icon={CalendarDays} text={formatDisplay(event.date)} />
          <MetaRow Icon={Clock}        text={event.time} />
          <MetaRow Icon={MapPin}       text={event.venue} />
        </div>

        {/* Description excerpt */}
        {event.description && (
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "#444",
            lineHeight: 1.6, marginTop: 4 }}>
            {event.description.length > 120
              ? event.description.slice(0, 120) + "…"
              : event.description}
          </p>
        )}
      </div>
    </div>
  );
}

function MetaRow({ Icon, text }) {
  if (!text) return null;
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 6,
      fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 12,
      color: "#444", textTransform: "uppercase", letterSpacing: "0.04em" }}>
      <Icon size={13} strokeWidth={2.5} style={{ flexShrink: 0 }} />
      {text}
    </span>
  );
}
