import { FileText, Upload, Download } from "lucide-react";

/**
 * DeliverableItem — a single row in the Event Deliverables section.
 * In view mode it shows a download link; in edit mode it shows a file upload input.
 *
 * @param {string}   label     - Display label e.g. "PROGRAM DESIGN"
 * @param {string}   url       - Existing file URL (for view / download)
 * @param {string}   name      - Form field name (for create / edit)
 * @param {function} onChange  - Called with the selected File (edit mode)
 * @param {boolean}  editMode  - true = show upload input, false = show download
 */
export default function DeliverableItem({ label, url, name, onChange, editMode = false }) {
  return (
    <div className="deliverable-row">
      {/* Left: icon + label */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
        <FileText size={18} strokeWidth={2} style={{ flexShrink: 0, color: "var(--black)" }} />
        <div>
          <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 12,
            textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</p>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 11, color: "#666", marginTop: 1 }}>
            {editMode ? "Upload File" : url ? "View Document" : "No file uploaded"}
          </p>
        </div>
      </div>

      {/* Right: action */}
      {editMode ? (
        <label style={{ cursor: "pointer", flexShrink: 0 }}>
          <Upload size={18} strokeWidth={2} style={{ color: "var(--amber)" }} />
          <input type="file" name={name} hidden
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.png"
            onChange={(e) => onChange?.(e.target.files[0])} />
        </label>
      ) : url ? (
        <a href={url} target="_blank" rel="noopener noreferrer"
          style={{ flexShrink: 0, color: "var(--navy)" }}>
          <Download size={18} strokeWidth={2} />
        </a>
      ) : (
        <Upload size={18} strokeWidth={2} style={{ color: "#ccc", flexShrink: 0 }} />
      )}
    </div>
  );
}
