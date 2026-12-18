"use client";

import { useEffect, useRef, useState } from "react";

// Shows a PDF as plain pages under each other. Phone browsers cannot show a PDF inside a page
// by themselves, so we draw it. Each page is drawn when it comes near the screen.
export default function PdfPages({ url, title }) {
  const box = useRef(null);
  const [state, setState] = useState("loading"); // loading | ready | failed

  useEffect(() => {
    const holder = box.current;
    let stopped = false;
    let task;
    let worker;
    let watcher;
    (async () => {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (stopped) return;
      worker = new pdfjs.PDFWorker({ port: new Worker(new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url), { type: "module" }) });
      task = pdfjs.getDocument({ url, worker });
      const doc = await task.promise;
      const first = (await doc.getPage(1)).getViewport({ scale: 1 });
      if (stopped) return;

      const draw = async (canvas) => {
        const page = await doc.getPage(Number(canvas.dataset.page));
        const size = page.getViewport({ scale: 1 });
        // Sharp on good screens, without asking a phone for a huge picture
        const scale = (canvas.clientWidth / size.width) * Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
        const viewport = page.getViewport({ scale });
        if (stopped) return;
        canvas.style.aspectRatio = `${size.width} / ${size.height}`;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
      };
      watcher = new IntersectionObserver((seen) => seen.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        watcher.unobserve(target);
        draw(target).catch(() => {});
      }), { root: holder.parentElement, rootMargin: "800px 0px" });
      for (let n = 1; n <= doc.numPages; n++) {
        const canvas = document.createElement("canvas");
        canvas.dataset.page = n;
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", `${title}, page ${n} of ${doc.numPages}`);
        canvas.className = "mx-auto mb-3 block w-full bg-white shadow-sm ring-1 ring-slate-200";
        canvas.style.aspectRatio = `${first.width} / ${first.height}`;
        holder.append(canvas);
        watcher.observe(canvas);
      }
      setState("ready");
    })().catch(() => !stopped && setState("failed"));
    return () => {
      stopped = true;
      watcher?.disconnect();
      task?.destroy();
      worker?.destroy();
      holder.replaceChildren();
    };
  }, [url, title]);

  return (
    <div className="min-h-0 flex-1 overflow-auto bg-slate-100 p-2 sm:p-5">
      {state === "loading" && <p role="status" className="py-24 text-center text-sm text-slate-500">Opening the file…</p>}
      {state === "failed" && <p role="alert" className="py-24 text-center text-sm text-slate-600">This PDF could not be shown here. Open it in a new tab or download it.</p>}
      <div ref={box} className="mx-auto max-w-3xl" />
    </div>
  );
}
