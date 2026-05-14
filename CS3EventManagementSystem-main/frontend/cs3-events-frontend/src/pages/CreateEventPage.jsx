import { useState } from "react";
import { Image as ImgIcon, CalendarDays, Clock, MapPin, User, Send, XCircle } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import DeliverableItem from "../components/DeliverableItem";
import { ErrorMessage } from "../components/LoadingSpinner";
import { events } from "../utils/api";

const BLANK = {
  title: "", status: "upcoming", date: "", time: "", venue: "",
  program_head: "", description: "",
};

/**
 * CreateEventPage — create a new event.
 * Also used for editing when `existingEvent` prop is provided.
 * API: POST /events/  (FormData, multipart)
 */
export default function CreateEventPage({ onNavigate, isAdmin, existingEvent = null }) {
  const [form,    setForm]    = useState(existingEvent ? {
    title:        existingEvent.title        ?? "",
    status:       existingEvent.status       ?? "upcoming",
    date:         existingEvent.date         ?? "",
    time:         existingEvent.time         ?? "",
    venue:        existingEvent.venue        ?? "",
    program_head: existingEvent.program_head ?? "",
    description:  existingEvent.description  ?? "",
  } : { ...BLANK });

  const [imageFile,     setImageFile]     = useState(null);
  const [imagePreview,  setImagePreview]  = useState(existingEvent?.image ?? null);
  const [deliverables,  setDeliverables]  = useState({
    program_design:       null,
    publication_materials:  null,
    event_poster:         null,
    line_item_budget:          null,
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const upd = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleDeliverable = (key) => (file) =>
    setDeliverables((p) => ({ ...p, [key]: file }));

  const handleSubmit = async (e, publish) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      // Validate required fields
      if (!form.title || !form.date || !form.time || !form.venue || !form.program_head) {
        throw new Error("Please fill all required fields.");
      }

      // Parse time range (e.g. "1:00 PM – 5:00 PM" or "1:00 PM - 5:00 PM")
      const timeParts = form.time.split(/\s*–\s*|\s*-\s*/);
      if (timeParts.length !== 2) {
        throw new Error("Time must be in format: '1:00 PM – 5:00 PM'");
      }

      const parseTime = (timeStr, dateStr) => {
        const match = timeStr.trim().match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (!match) throw new Error("Invalid time format");
        let [, h, m, period] = match;
        h = parseInt(h);
        m = parseInt(m);
        if (period.toUpperCase() === "PM" && h !== 12) h += 12;
        if (period.toUpperCase() === "AM" && h === 12) h = 0;
        return new Date(`${dateStr}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`);
      };

      const startDt = parseTime(timeParts[0], form.date);
      const endDt = parseTime(timeParts[1], form.date);

      if (startDt >= endDt) {
        throw new Error("End time must be after start time.");
      }

      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("venue", form.venue);
      fd.append("description", form.description);
      fd.append("program_head", form.program_head);
      fd.append("start_datetime", startDt.toISOString());
      fd.append("end_datetime", endDt.toISOString());
      
      if (imageFile) fd.append("image", imageFile);
      Object.entries(deliverables).forEach(([k, v]) => { if (v) fd.append(k, v); });

      if (existingEvent) {
        await events.update(existingEvent.id, fd);
      } else {
        await events.create(fd);
      }
      onNavigate("events");
    } catch (err) {
      setError(err.message || "Failed to save event.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout activePage="events" onNavigate={onNavigate} isAdmin={isAdmin}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "36px 24px" }}>
        <h1 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 54,
          letterSpacing: "0.02em", lineHeight: 1, marginBottom: 15 }}>
          {existingEvent ? "EDIT EVENT" : "CREATE EVENT"}
        </h1>
        <div style={{ borderBottom: "5px solid var(--black)", marginBottom: 28 }} />

        <ErrorMessage message={error} />

        <form onSubmit={(e) => handleSubmit(e, false)}>
          <div className="split-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>

            {/* ── Left column ────────────────────────────────── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Image upload + title + status */}
              <div style={{ border: "3px solid var(--black)", borderRadius: "10px",
                boxShadow: "7px 7px 0 var(--amber)", overflow: "hidden" }}>
                {/* Image area */}
                <label style={{ display: "block", cursor: "pointer" }}>
                  <div style={{ height: 250, background: "#D9D9D9",
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    borderBottom: "3px solid var(--black)", overflow: "hidden" }}>
                    {imagePreview
                      ? <img src={imagePreview} alt="preview"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : <>
                          <ImgIcon size={40} strokeWidth={1.5} color="#888" />
                          <span style={{ fontFamily: "var(--font-primary)", fontWeight: 600,
                            fontSize: 13, color: "#888", marginTop: 6 }}>IMAGE — Upload Image</span>
                        </>
                    }
                  </div>
                  <input type="file" hidden accept="image/*" onChange={handleImage} />
                </label>

                {/* Title + status */}
                <div style={{ padding: "20px 20px", display: "flex",
                  alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <input name="title" value={form.title} onChange={upd}
                    placeholder="Enter Title..." required
                    style={{ flex: 10, border: "none", outline: "none",
                      fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 20,
                      background: "transparent" }} />
                  <select name="status" value={form.status} onChange={upd}
                    style={{ border: "1px solid var(--black)", padding: "4px 8px",
                      fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 12,
                      cursor: "pointer", background: "var(--white)" }}>
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              {/* Event Details */}
              <div style={{ border: "3px solid var(--black)", borderRadius: "10px",
                boxShadow: "7px 7px 0 var(--amber)", background: "var(--amber)", padding: 20 }}>
                <p className="section-title">EVENT DETAILS</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 20px" }}>
                  <FormField Icon={CalendarDays} label="DATE">
                    <input name="date" type="date" className="cs-input" value={form.date}
                      onChange={upd} required />
                  </FormField>
                  <FormField Icon={MapPin} label="LOCATION">
                    <input name="venue" className="cs-input" placeholder="Enter Location"
                      value={form.venue} onChange={upd} required />
                  </FormField>
                  <FormField Icon={Clock} label="TIME">
                    <input name="time" className="cs-input" placeholder="e.g. 1:00 PM – 5:00 PM"
                      value={form.time} onChange={upd} required />
                  </FormField>
                  <FormField Icon={User} label="PROGRAM HEAD">
                    <input name="program_head" className="cs-input" placeholder="Enter Name"
                      value={form.program_head} onChange={upd} />
                  </FormField>
                </div>
              </div>
            </div>

            {/* ── Right column ───────────────────────────────── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* About */}
              <div className="panel">
                <p className="section-title">ABOUT THIS EVENT</p>
                <textarea name="description" className="cs-input"
                  placeholder="Enter event description" value={form.description}
                  onChange={upd} style={{ minHeight: 172 }} />
              </div>

              {/* Deliverables */}
              <div className="panel">
                <p className="section-title">EVENT DELIVERABLES</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <DeliverableItem label="PROGRAM DESIGN"      name="program_design"
                    url={existingEvent?.program_design_url} editMode
                    onChange={handleDeliverable("program_design")} />
                  <DeliverableItem label="PUBLISHED MATERIALS" name="publication_materials"
                    url={existingEvent?.published_materials_url} editMode
                    onChange={handleDeliverable("publication_materials")} />
                  <DeliverableItem label="EVENT POSTER"        name="event_poster"
                    url={existingEvent?.event_poster_url} editMode
                    onChange={handleDeliverable("event_poster")} />
                  <DeliverableItem label="LINE BUDGET"         name="line_item_budget"
                    url={existingEvent?.line_budget_url} editMode
                    onChange={handleDeliverable("line_item_budget")} />
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <button type="submit" disabled={loading}
                  className="btn-primary" style={{ justifyContent: "center" }}>
                  <Send size={16} /> {loading ? "SAVING…" : "PUBLISH"}
                </button>
                <button type="button"
                  className="btn-danger" style={{ justifyContent: "center" }}
                  onClick={() => onNavigate("events")}>
                  <XCircle size={16} /> CANCEL
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}

function FormField({ Icon, label, children }) {
  return (
    <div>
      <label style={{ display: "flex", alignItems: "center", gap: 5,
        fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 12,
        textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 5 }}>
        <Icon size={13} strokeWidth={2.5} />{label}
      </label>
      {children}
    </div>
  );
}
