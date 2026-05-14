/**
 * BarChart — pure-CSS bar chart for the dashboard analytics panel.
 * @param {Array} data  [{ label, value, color }]
 */
export default function BarChart({ data = [] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const ticks = Array.from({ length: Math.ceil(max) + 1 }, (_, i) => i);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 180 }}>
      {/* Chart area */}
      <div style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: 20,
        padding: "0 8px 0 36px", position: "relative" }}>
        {/* Grid lines + y-axis labels */}
        {ticks.map((t) => (
          <div key={t} style={{
            position: "absolute", left: 0, right: 8,
            bottom: `${(t / (max + 1)) * 100}%`,
            borderTop: "1px dashed #ccc",
            display: "flex", alignItems: "center",
          }}>
            <span style={{ fontFamily: "var(--font-secondary)", fontSize: 11, color: "#888",
              marginLeft: 2, marginTop: -7, minWidth: 24 }}>{t}</span>
          </div>
        ))}

        {/* Bars */}
        {data.map((bar) => (
          <div key={bar.label} style={{ flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", position: "relative", zIndex: 1 }}>
            <div style={{
              width: "70%", maxWidth: 52,
              height: `${(bar.value / (max + 1)) * 160}px`,
              background: bar.color || "var(--amber)",
              border: "2px solid var(--black)",
              transition: "height 0.5s cubic-bezier(0.22,1,0.36,1)",
              minHeight: bar.value > 0 ? 4 : 0,
            }} />
          </div>
        ))}
      </div>

      {/* X-axis */}
      <div style={{ borderTop: "2px solid var(--black)",
        display: "flex", gap: 20, padding: "6px 8px 0 36px" }}>
        {data.map((bar) => (
          <div key={bar.label} style={{ flex: 1, textAlign: "center" }}>
            <span style={{ fontFamily: "var(--font-secondary)", fontSize: 11, fontWeight: 600,
              color: "#555", textTransform: "uppercase" }}>{bar.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
