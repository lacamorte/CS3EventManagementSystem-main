import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Footer from "../components/Footer";
import { auth, token } from "../utils/api";
import { ErrorMessage } from "../components/LoadingSpinner";

/**
 * LoginPage
 * @param {function} onLogin      - called with { user } after successful login
 * @param {function} onGuestEntry - called when "VIEW AS GUEST" is clicked
 */
export default function LoginPage({ onLogin, onGuestEntry }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await auth.login(email, password);
      token.set(data.access_token);
      if (data.refresh_token) token.setRefresh(data.refresh_token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--white)" }}>
     

      {/* ── Content ───────────────────────────────────────────── */}
      <main style={{ flex: 1, display: "flex", alignItems: "center",
        padding: "40px 24px", maxWidth: 1200, margin: "0 auto", width: "100%" }}>
        <div className="split-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr",
          gap: 40, width: "100%", alignItems: "center" }}>

          {/* ── Login Form Panel ─────────────────────────────── */}
          <div style={{ background: "var(--amber)", border: "5px solid var(--black)", padding: "36px 40px" }}>
            <h1 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 40,
              marginBottom: 28 }}>
              LOGIN{" "}
              <span style={{ color: "#F1F1F2", textShadow: "0 4px 4px rgba(0,0,0,0.69)" }}>PORTAL</span>
            </h1>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={labelStyle}>EMAIL ADDRESS</label>
                <input type="email" className="cs-input" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address" required />
              </div>
              <div>
                <label style={labelStyle}>PASSWORD</label>
                <div style={{ position: "relative" }}>
                  <input type={showPw ? "text" : "password"} className="cs-input"
                    value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password" required style={{ paddingRight: 44 }} />
                  <button type="button"
                    onClick={() => setShowPw((v) => !v)}
                    style={eyeBtnStyle}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <ErrorMessage message={error} />

              <button type="submit" disabled={loading}
                style={{ marginTop: 8, padding: "12px",
                  background: "var(--white)", border: "1px solid var(--black)",
                  boxShadow: "10px 10px 0 #FFC77B",
                  fontFamily: "var(--font-primary)", fontWeight: 700,
                  fontSize: 18, textTransform: "uppercase",
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? 0.6 : 1 }}>
                {loading ? "AUTHENTICATING…" : "ACCESS DASHBOARD"}
              </button>
            </form>

            <div style={{ borderTop: "1px solid var(--black)", margin: "24px 0" }} />

            <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 10 }}>
              <button onClick={onGuestEntry}
                style={{ background: "none", border: "none", cursor: "pointer",
                  fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 14,
                  textDecoration: "underline", color: "var(--black)" }}>
                VIEW AS GUEST
              </button>
            </div>
          </div>

          {/* ── Brand Graphic ────────────────────────────────── */}
          <BrandGraphic />
        </div>
      </main>

      <Footer />
    </div>
  );
}

function BrandGraphic() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "0 16px" }}>
      {/* CS3 EVENTS box */}
      <div style={{
        background: "#237194",
        border: "10px solid var(--black)",
        boxShadow: "30px 20px 0 var(--black)",
        padding: "20px 28px",
        transform: "rotate(-5deg)",
        marginBottom: 16,
      }}>
        <div style={{ fontFamily: "'Chakra Petch',sans-serif", fontWeight: 700,
          fontSize: "clamp(60px,9vw,130px)", lineHeight: "75%",
          color: "var(--white)", textShadow: "0 4px 4px rgba(0,0,0,0.25)",
          transform: "rotate(-5deg)" }}>
          CS3
          <br />
          EVENTS
        </div>
      </div>
      {/* CSSS banner */}
      <div style={{
        background: "var(--teal)",
        border: "5px solid var(--black)",
        boxShadow: "10px 10px 0 var(--black)",
        padding: "14px 22px",
      }}>
        <div style={{ fontFamily: "'Chakra Petch',sans-serif", fontWeight: 700,
          fontSize: "clamp(18px,2.5vw,42px)", lineHeight: "1.1",
          color: "var(--white)" }}>
          COMPUTER SCIENCE
          <br />
          STUDENT SOCIETY
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontFamily: "var(--font-primary)",
  fontWeight: 700, fontSize: 14,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  marginBottom: 6,
};

const eyeBtnStyle = {
  position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
  background: "none", border: "none", cursor: "pointer", color: "#666",
  display: "flex", alignItems: "center",
};
