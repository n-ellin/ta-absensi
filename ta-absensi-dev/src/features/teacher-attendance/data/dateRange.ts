const months = "Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des".split(" ");

// The attendance fixtures store Indonesian display dates, e.g. "8 Des 2026".
export function inAttendanceRange(date: string, { start, end }: { start: string; end: string }) {
  const [day, label, year] = date.split(" ");
  const month = months.indexOf(label) + 1;
  const iso = [year, String(month).padStart(2, "0"), day.padStart(2, "0")].join("-");
  return (!start || iso >= start) && (!end || iso <= end);
}
