const toBn = (n) => new Intl.NumberFormat("bn-BD").format(n);

export const isRecorded = (course) => String(course?.type || "").toLowerCase() === "recorded";

// "2 hr 8 min" / "২ ঘণ্টা ৮ মিনিট" from a number of minutes
export const durationText = (minutes, bn) => {
  const total = Math.round(Number(minutes) || 0);
  if (total <= 0) return "";
  const h = Math.floor(total / 60);
  const m = total % 60;
  const n = (v) => (bn ? toBn(v) : v);
  if (bn) return [h && `${n(h)} ঘণ্টা`, m && `${n(m)} মিনিট`].filter(Boolean).join(" ");
  return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ");
};

// What kind of course it is, in words a student understands
export const typeLabel = (course, bn) => {
  if (isRecorded(course)) return bn ? "রেকর্ডেড কোর্স" : "Recorded course";
  if (String(course?.type || "").toLowerCase() === "online") return bn ? "লাইভ অনলাইন" : "Live online";
  return course?.type || "";
};
