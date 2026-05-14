import { LayoutDashboard, Layers, CalendarDays, User, Plus, LogIn } from "lucide-react";

/**
 * Navbar — top navigation bar.
 * Admin:  Dashboard | Events | Calendar | Profile  [+ CREATE EVENT]
 * Guest:  Dashboard | Events | Calendar | Login
 *
 * @param {string}   activePage   current page key
 * @param {function} onNavigate   (pageKey) => void
 * @param {boolean}  isAdmin      show admin-only controls
 */
export default function Navbar({ activePage, onNavigate, isAdmin }) {
  const adminItems = [
    { key: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { key: "events",    label: "Events",    Icon: Layers },
    { key: "calendar",  label: "Calendar",  Icon: CalendarDays },
    { key: "profile",   label: "Profile",   Icon: User },
  ];

  const guestItems = [
    { key: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { key: "events",    label: "Events",    Icon: Layers },
    { key: "calendar",  label: "Calendar",  Icon: CalendarDays },
    { key: "login",     label: "Login",     Icon: LogIn },
  ];

  const items = isAdmin ? adminItems : guestItems;

  const isCreateActive = activePage === "create-event";

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "var(--white)",
      padding: "40px 0 0",
    }}>
      <div style={{
        width: "100%", maxWidth: 1300, margin: "0 auto",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: 20, padding: "0 20px 0",
      }}>
        {/* ── Logo ──────────────────────────────────────────────── */}
        <div
          onClick={() => onNavigate("dashboard")}
          style={{
            width: 83, height: 83, flexShrink: 0, cursor: "pointer",
            background: "var(--white)",
            border: "2px solid var(--black)",
            boxShadow: "10px 10px 0 var(--amber)",
            borderRadius: 10,
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 2,
          }}
        >
          <img src="/cs3logo.jpg" alt="CS3 Logo" style={{ width: 50, height: 40 }} />
          <span style={{ fontFamily: "var(--font-primary)", fontWeight: 700,
            fontSize: 7, color: "var(--amber)", letterSpacing: 0.8 }}>CS³ Events</span>
        </div>

        {/* ── Nav items container ────────────────────────────────── */}
        <nav style={{
          width: 888, height: 85,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 30,
          background: "var(--white)",
          border: "2px solid var(--black)",
          borderRadius: 10,
          boxShadow: "10px 10px 0 var(--amber)",
          borderRadius: 10,
          padding: "10px 10px",
          flexShrink: 0,
        }}>
          {items.map(({ key, label, Icon }) => {
            const active = activePage === key;
            return (
              <button key={key} onClick={() => onNavigate(key)}
                style={{
                  width: 175, height: 45,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 17,
                  border: "2px solid var(--black)",
                  borderRadius: 10,
                  background: active ? "var(--amber)" : "var(--white)",
                  fontFamily: "var(--font-secondary)",
                  fontWeight: 600, fontSize: 14,
                  cursor: "pointer",
                  transition: "all 0.12s",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = "#FFF3DA";
          
            
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = "var(--white)";
            
                  }
                }}
              >
                <Icon size={20} strokeWidth={2} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* ── CREATE EVENT (admin only) ──────────────────────────── */}

        {isAdmin && (
          <button
            onClick={() => onNavigate("create-event")}
            style={{
              display: "flex", alignItems: "center", gap: 15,
              padding: "10px 40px",
              background: isCreateActive ? "var(--amber)" : "var(--white)",
              border: "2px solid var(--black)",
              borderRadius: 10,
              boxShadow: isCreateActive ? "0px 0px 0 var(--amber)" : "8px 8px 0 var(--amber)",
              transform: isCreateActive ? "translate(2px,2px)" : "translate(0px,0px)",
              fontFamily: "var(--font-primary)",
              fontWeight: 700, fontSize: 13,
              textTransform: "uppercase", letterSpacing: "0.06em",
              lineHeight: 1.3, cursor: "pointer",
              transition: "all 0.12s", flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              if (!isCreateActive) {
                e.currentTarget.style.transform = "translate(2px,2px)";
                e.currentTarget.style.background = "color-mix(in srgb, var(--amber) 80%, var(--white))";
                e.currentTarget.style.boxShadow = "0px 0px 0 var(--amber)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isCreateActive) {
                e.currentTarget.style.transform = "translate(0px,0px)";
                e.currentTarget.style.background = "var(--white)";
                e.currentTarget.style.boxShadow = "8px 8px 0 var(--amber)";
              }
            }}
          >
            <Plus size={20} strokeWidth={3} />
            <span>CREATE 
            <br />EVENT</span>
          </button>
        )}
      </div>
    </header>
  );
}
