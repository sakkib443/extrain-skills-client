import { API } from "@/components/Admin/course/adminUi";

// Puts a file on our own hosting and gives back { url, name, type, size }. It goes up in small parts, each tried
// again if the internet drops for a moment. The server's side is modules/upload/upload.ts.
const PART = 8 * 1024 * 1024;
export const ACCEPT = { image: ".jpg,.jpeg,.png,.webp,.gif", video: ".mp4,.webm,.mov" };
export const MAX_MB = { image: 10, video: 1024, file: 50 };

const OFFLINE = "Could not upload. Check your internet and try again.";
const token = () => `Bearer ${localStorage.getItem("token") || ""}`;

// fetch cannot tell how far an upload is
const sendPart = (url, body, onProgress) =>
  new Promise((resolve, reject) => {
    const req = new XMLHttpRequest();
    req.open("PUT", url);
    req.setRequestHeader("Authorization", token());
    req.setRequestHeader("Content-Type", "application/octet-stream");
    req.upload.onprogress = (e) => onProgress(e.loaded);
    req.onerror = () => reject(Object.assign(new Error(OFFLINE), { again: true }));
    req.onload = () => {
      if (req.status === 200) return resolve();
      let message = "";
      try { message = JSON.parse(req.responseText).message; } catch { /* not our server's answer */ }
      reject(Object.assign(new Error(message || OFFLINE), { again: req.status >= 500 }));
    };
    req.send(body);
  });

// A photo straight from a phone or a camera is far bigger than a page needs: it is made smaller first
const shrink = async (file) => {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, 1920 / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((done) => canvas.toBlob(done, "image/webp", 0.86));
    if (blob?.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
};

export async function uploadFile(original, kind, onPercent = () => {}) {
  const file = kind === "image" ? await shrink(original) : original;
  if (!file.size) throw new Error("This file is empty");
  if (file.size > MAX_MB[kind] * 1024 * 1024) throw new Error(`The file is too big. The limit is ${MAX_MB[kind]} MB.`);
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const parts = Math.ceil(file.size / PART);
  for (let i = 0; i < parts; i++) {
    const from = i * PART;
    for (let tries = 1; ; tries++) {
      try {
        await sendPart(`${API}/uploads/${id}/${i}`, file.slice(from, from + PART), (loaded) => onPercent(Math.min(99, Math.round(((from + loaded) / file.size) * 100))));
        break;
      } catch (e) {
        if (!e.again || tries === 4) throw e;
        await new Promise((done) => setTimeout(done, tries * 1500));
      }
    }
  }
  const res = await fetch(`${API}/uploads/${id}/finish`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: token() }, body: JSON.stringify({ kind, name: file.name.slice(-300), parts }),
  }).catch(() => { throw new Error(OFFLINE); });
  const data = await res.json().catch(() => ({}));
  if (!data.success) throw new Error(data.message || OFFLINE);
  onPercent(100);
  return data.data;
}
