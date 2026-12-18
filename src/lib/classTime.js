// "20:00" -> "08:00 PM"
const clock12 = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
// The text a batch keeps and students see: "08:00 PM - 10:00 PM"
export const timeText = (start, end) => (start && end ? `${clock12(start)} - ${clock12(end)}` : "");

// The other way round, also for texts typed by hand earlier ("8.30pm to 10pm")
export const parseTimes = (text = "") => {
  const found = [...String(text).matchAll(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/gi)].slice(0, 2).map(([, h, m, half]) => {
    let hour = Number(h) % (half ? 12 : 24);
    if (/pm/i.test(half || "")) hour += 12;
    return `${String(hour).padStart(2, "0")}:${m || "00"}`;
  });
  return found.length === 2 ? found : ["", ""];
};
