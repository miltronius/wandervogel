/** Hours as "3:45", the way hiking signs and tour pages show them. */
export function formatHours(hours: number) {
  const min = Math.round(hours * 60);
  return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
}
