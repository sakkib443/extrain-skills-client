"use client";

import { useEffect, useRef } from "react";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") + "/api";

// A random id for this browser, made once and kept. It says nothing about the person.
const deviceId = () => {
  let id = localStorage.getItem("exs-visitor");
  if (!id) {
    id = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem("exs-visitor", id);
  }
  return id;
};

// Tells our server this page was opened, so the admin can see visits and devices.
// Staff opening the page while signed in are not counted.
export default function VisitCounter({ page }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (user && ["admin", "superAdmin", "trainingManager", "mentor"].includes(user.role)) return;
      const q = new URLSearchParams(window.location.search);
      let ref = "";
      try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch { /* no referrer */ }
      fetch(`${API}/views`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          page,
          visitorId: deviceId(),
          utm: q.get("utm_source") || "",
          click: q.has("fbclid") ? "fbclid" : q.has("gclid") ? "gclid" : "",
          touch: navigator.maxTouchPoints || 0,
          ref,
        }),
      }).catch(() => {});
    } catch {
      /* counting must never break the page */
    }
  }, [page]);

  return null;
}
