export default function Footer() {
  return (
    <footer style={{ background: "var(--amber)", borderTop: "3px solid var(--black)", marginTop: "auto" }}>
      <div style={{ maxWidth: 1400, margin: "5px auto", padding: "20px 24px" }}>
        <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 22,
          color: "var(--black)", marginBottom: 4 }}>
          CS³ EVENTS USTP
        </p>
        <p style={{ fontFamily: "var(--font-primary)", fontWeight: 500, fontSize: 11,
          color: "var(--black)", marginBottom: 14 }}>
          A centralized event management platform for Computer Science Student Society.
        </p>
        <div style={{ borderTop: "1px solid var(--black)", paddingTop: 10 }}>
          <p style={{ fontFamily: "var(--font-primary)", fontSize: 11, color: "var(--black)",
            textAlign: "center" }}>
            All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
