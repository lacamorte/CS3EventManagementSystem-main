import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import { LoadingSpinner, ErrorMessage } from "../components/LoadingSpinner";
import { auth, token } from "../utils/api";
import { formatDateTime } from "../utils/dateHelpers";

const MOCK_PROFILE = {
  id: 1,
  name: "Admin User",
  email: "admin@test.com",
  role: "admin",
  bio: "A sample admin user profile showcasing the application features.",
  permissions: ["create-event", "edit-event", "delete-event", "view-analytics", "manage-users"],
  first_login: "2026-04-01T08:00:00Z",
  last_login: "2026-05-08T14:30:00Z",
};

/**
 * ProfilePage
 * API: GET /auth/profile/
 * Returns: { id, name, email, role, bio, permissions, first_login, last_login }
 */
export default function ProfilePage({ onNavigate, isAdmin, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await auth.getProfile();
        setProfile(data);
      } catch (e) {
        setError(e.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await auth.logout();
    } catch (_) { /* ignore logout API errors */ }
    token.clear();
    onLogout();
  };

  /* Initials avatar from name */
  const initials = profile?.name
    ? profile.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <MainLayout activePage="profile" onNavigate={onNavigate} isAdmin={isAdmin}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "36px 24px" }}>
        <h1 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 54,
          letterSpacing: "0.02em", lineHeight: 1, marginBottom: 28 }}>
          USER PROFILE
        </h1>
        <div style={{ borderBottom: "3px solid var(--black)", marginBottom: 28 }} />

        {loading && <LoadingSpinner />}
        <ErrorMessage message={error} />

        {!loading && profile && (
          <div className="split-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>

            {/* ── Left column ────────────────────────────────── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Avatar card */}
              <div style={{ border: "3px solid var(--black)",borderRadius: 10,
                boxShadow: "6px 6px 0 var(--amber)", background: "var(--white)",
                padding: "32px 24px", textAlign: "center" }}>
                {/* Initials circle */}
                <div style={{ width: 100, height: 100, borderRadius: "50%",
                  background: "var(--amber)", border: "4px solid var(--black)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 16px",
                  fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 32,
                  color: "var(--black)" }}>
                  {initials}
                </div>
                <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700,
                  fontSize: 20, textTransform: "uppercase", letterSpacing: "0.04em",
                  marginBottom: 4 }}>
                  {profile.name}
                </p>
                <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13,
                  color: "#333", marginBottom: 16 }}>
                  {profile.email}
                </p>
                <span className="badge badge-auth">
                  {profile.role?.toUpperCase() ?? "USER"}
                </span>
              </div>

              {/* Permissions & Access */}
              <div className="panel"
                style={{ background: "color-mix(in sgrb, var(--amber) 80%, var(--white))" }} 
              >
                <p className="section-title">PERMISSION AND ACCESS</p>
                {profile.permissions && profile.permissions.length > 0 ? (
                  <ul style={{ fontFamily: "var(--font-secondary)", fontSize: 13,
                    color: "#333", lineHeight: 2, paddingLeft: 16 }}>
                    {profile.permissions.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                ) : (
                  <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "#aaa" }}>
                    No specific permissions set.
                  </p>
                )}
              </div>
            </div>

            {/* ── Right column ───────────────────────────────── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* About */}
              <div className="panel">
                <p className="section-title">ABOUT THIS USER</p>
                <p style={{ fontFamily: "var(--font-secondary)", fontSize: 14,
                  color: profile.bio ? "#333" : "#aaa", lineHeight: 1.65, minHeight: 80 }}>
                  {profile.bio || "No bio provided."}
                </p>
              </div>

              {/* Login Activity */}
              <div className="panel">
                <p className="section-title">LOGIN ACTIVITY</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <ActivityRow
                    label="First access to site"
                    value={formatDateTime(profile.first_login)} />
                  <ActivityRow
                    label="Last access to site"
                    value={formatDateTime(profile.last_login)} />
                </div>
              </div>

              {/* Logout button */}
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button className="btn-danger" disabled={loggingOut}
                  onClick={handleLogout} style={{ minWidth: 200, justifyContent: "center" }}>
                  <LogOut size={16} />
                  {loggingOut ? "LOGGING OUT…" : "LOGOUT"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

function ActivityRow({ label, value }) {
  return (
    <div>
      <p style={{ fontFamily: "var(--font-primary)", fontWeight: 700,
        fontSize: 13, textTransform: "uppercase", marginBottom: 2 }}>
        {label}
      </p>
      <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "#555" }}>
        {value || "—"}
      </p>
    </div>
  );
}
