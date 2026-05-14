import { useEffect, useState } from "react";
import CreateEventPage from "./CreateEventPage";
import { LoadingSpinner, ErrorMessage } from "../components/LoadingSpinner";
import { events } from "../utils/api";
import MainLayout from "../layouts/MainLayout";

/**
 * EditEventPage — loads an existing event then renders the full CreateEventPage form pre-filled.
 */
export default function EditEventPage({ eventId, onNavigate, isAdmin }) {
  const [event,   setEvent]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await events.getById(eventId);
        setEvent(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [eventId]);

  if (loading) return (
    <MainLayout activePage="events" onNavigate={onNavigate} isAdmin={isAdmin}>
      <LoadingSpinner />
    </MainLayout>
  );

  if (error) return (
    <MainLayout activePage="events" onNavigate={onNavigate} isAdmin={isAdmin}>
      <div style={{ padding: 40 }}><ErrorMessage message={error} /></div>
    </MainLayout>
  );

  return (
    <CreateEventPage
      onNavigate={onNavigate}
      isAdmin={isAdmin}
      existingEvent={event}
    />
  );
}
