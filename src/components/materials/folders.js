// Batch Materials: what the pages of the office, the mentors and the students share.
// Inside a batch every class is a folder, saved with the title "Class 3: Name".

const SERVER = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Uploaded files are saved as "/api/classes/files/…" (videos and pictures "/uploads/…") and live on the API server
export const fileLink = (url = "") => (isUpload(url) ? SERVER.replace(/\/$/, "") + url : url);
export const isUpload = (url = "") => /^\/(api|uploads)\//.test(url);

export const numberOf = (title = "") => Number((title.match(/^Class\s*0*(\d+)/i) || [])[1]) || 0;
export const nameOf = (title = "") => title.replace(/^Class\s*\d+\s*[:\-–.]?\s*/i, "");
export const recordingsOf = (c) => (c.recordings?.length ? c.recordings : c.recordingUrl ? [{ title: "Recording", url: c.recordingUrl }] : []);

// Class 1, 2, 3…; folders made earlier without a number come after, by date
export const inOrder = (list) =>
  [...list].sort((a, b) => (numberOf(a.title) || 1e6) - (numberOf(b.title) || 1e6) || new Date(a.date) - new Date(b.date))
    .map((c, i) => ({ ...c, number: numberOf(c.title) || i + 1, name: nameOf(c.title) }));

// Dates are saved as a plain day, so they are read in UTC to stay on that day everywhere
export const dayText = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "");
export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : /(s|x|ch|sh)$/.test(word) ? "es" : "s"}`;

const IMAGE = /^(png|jpe?g|webp|gif)$/i;
export const kindOf = (m) => {
  const ext = (m.fileUrl || "").split(/[?#]/)[0].split(".").pop();
  if (/^pdf$/i.test(ext)) return "pdf";
  if (IMAGE.test(ext)) return "image";
  if (isUpload(m.fileUrl) && /^(txt|csv)$/i.test(ext)) return "text";
  return embedOf(m.fileUrl) ? "embed" : "other";
};
// Files that open inside our own page; Word, Excel, slides and ZIP can only be downloaded
export const canView = (m) => kindOf(m) !== "other";

// Where a recording link can play inside our own page
export const embedOf = (url = "") => {
  const drive = /drive\.google\.com/.test(url) && (url.match(/\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/));
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : "";
};
