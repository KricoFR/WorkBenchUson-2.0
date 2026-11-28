export function formatDate(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}