import { useState, useEffect } from "react";
import LoginPage           from "./pages/LoginPage";
import DashboardPage       from "./pages/DashboardPage";
import EventsDirectoryPage from "./pages/EventsDirectoryPage";
import EventDetailPage     from "./pages/EventDetailPage";
import CreateEventPage     from "./pages/CreateEventPage";
import EditEventPage       from "./pages/EditEventPage";
import CalendarPage        from "./pages/CalendarPage";
import ProfilePage         from "./pages/ProfilePage";
import { token } from "./utils/api";

/**
 * App — lightweight client-side router using a simple `page` state.
 *
 * Page keys:
 *   "login" | "dashboard" | "events" | "event-detail" |
 *   "create-event" | "edit-event" | "calendar" | "profile"
 *
 * Auth state:
 *   isAuthenticated = true  → full admin nav
 *   isAuthenticated = false → guest nav (no CREATE EVENT, no Profile actions)
 */
export default function App() {
  const [page,    setPage]    = useState("login");
  const [pageArg, setPageArg] = useState(null);   // e.g. eventId for detail / edit
  const [user,    setUser]    = useState(null);    // { id, name, email, role }
  const [isAuth,  setIsAuth]  = useState(false);

  /* Rehydrate session from localStorage on first mount */
  useEffect(() => {
    const tk = token.get();
    if (tk) {
      // Token present but we don't have the user object.
      // Navigate to dashboard and let DashboardPage's API call
      // surface any 401 which will force re-login.
      setIsAuth(true);
      setPage("dashboard");
    }
  }, []);

  /* ── Navigation handler ─────────────────────────────────── */
  const navigate = (to, arg = null) => {
    setPageArg(arg);
    setPage(to);
  };

  /* ── Auth callbacks ─────────────────────────────────────── */
  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuth(true);
    setPage("dashboard");
  };

  const handleGuestEntry = () => {
    setUser(null);
    setIsAuth(false);
    setPage("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuth(false);
    setPage("login");
  };

  /* ── Admin = authenticated user with role "admin" or "authorized" ── */
  const isAdmin = isAuth && (
    !user?.role ||
    user.role === "admin" ||
    user.role === "authorized"
  );

  /* ── Render correct page ────────────────────────────────── */
  switch (page) {
    case "login":
      return (
        <LoginPage
          onLogin={handleLogin}
          onGuestEntry={handleGuestEntry}
        />
      );

    case "dashboard":
      return <DashboardPage onNavigate={navigate} isAdmin={isAdmin} />;

    case "events":
      return <EventsDirectoryPage onNavigate={navigate} isAdmin={isAdmin} />;

    case "event-detail":
      return (
        <EventDetailPage
          eventId={pageArg}
          onNavigate={navigate}
          isAdmin={isAdmin}
        />
      );

    case "create-event":
      return isAdmin
        ? <CreateEventPage onNavigate={navigate} isAdmin={isAdmin} />
        : <DashboardPage   onNavigate={navigate} isAdmin={isAdmin} />;

    case "edit-event":
      return isAdmin
        ? <EditEventPage eventId={pageArg} onNavigate={navigate} isAdmin={isAdmin} />
        : <DashboardPage onNavigate={navigate} isAdmin={isAdmin} />;

    case "calendar":
      return <CalendarPage onNavigate={navigate} isAdmin={isAdmin} />;

    case "profile":
      return isAuth
        ? <ProfilePage onNavigate={navigate} isAdmin={isAdmin} onLogout={handleLogout} />
        : <LoginPage onLogin={handleLogin} onGuestEntry={handleGuestEntry} />;

    default:
      return <DashboardPage onNavigate={navigate} isAdmin={isAdmin} />;
  }
}
