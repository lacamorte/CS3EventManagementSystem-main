/** Loading spinner centered in container */
export function LoadingSpinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
      <div className="spinner" />
    </div>
  );
}

/**
 * EmptyState — shown when an API call returns an empty list.
 * @param {string} message
 */
export function EmptyState({ message = "No data found." }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px" }}>
      <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700,
        fontSize: 24, color: "#ccc", textTransform: "uppercase" }}>
        {message}
      </p>
    </div>
  );
}

/**
 * ErrorMessage — inline error box.
 * @param {string} message
 */
export function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div style={{
      padding: "10px 14px", background: "#fde8e8",
      border: "2px solid var(--red)", marginBottom: 12,
      borderRadius: 6,
      fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 13, color: "#7b0000",
    }}>
      {message}
    </div>
  );
}
