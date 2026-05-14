/** StatusBadge — coloured pill for upcoming / ongoing / completed */
export default function StatusBadge({ status }) {
  const map = {
    upcoming:  "badge badge-upcoming",
    ongoing:   "badge badge-ongoing",
    completed: "badge badge-completed",
  };
  return <span className={map[status] ?? "badge"}>{status?.toUpperCase()}</span>;
}
