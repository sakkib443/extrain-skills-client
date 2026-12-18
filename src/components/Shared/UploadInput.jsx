"use client";

import { useRef, useState } from "react";
import { FiLoader, FiUploadCloud } from "react-icons/fi";
import { inputClass } from "@/components/Admin/course/adminUi";
import { ACCEPT, uploadFile } from "@/lib/upload";

// Picks a picture or a video from the computer and puts it on our hosting
export function UploadButton({ kind = "image", onUploaded, onError, onBusy, className, label = "Upload", children }) {
  const input = useRef(null);
  const [percent, setPercent] = useState(null);
  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    onError?.("");
    setPercent(0);
    onBusy?.(true);
    try {
      onUploaded((await uploadFile(file, kind, setPercent)).url, file);
    } catch (err) {
      onError?.(err.message);
    }
    setPercent(null);
    onBusy?.(false);
  };
  return (
    <>
      <input ref={input} type="file" accept={ACCEPT[kind]} onChange={pick} className="hidden" aria-hidden="true" tabIndex={-1} />
      <button type="button" aria-label={label} title={label} disabled={percent !== null} onClick={() => input.current.click()} className={className}>
        {percent === null ? children : <><FiLoader size={15} className="animate-spin" aria-hidden="true" /> {percent}%</>}
      </button>
    </>
  );
}

// A link box with an Upload button beside it: the link of the uploaded file goes into the box
export default function UploadInput({ kind = "image", value, onChange, label, onFile, onBusy, className = inputClass, ...props }) {
  const [error, setError] = useState("");
  return (
    <div>
      <div className="flex gap-2">
        <input aria-label={label} value={value || ""} onChange={(e) => { setError(""); onChange(e.target.value); }} placeholder="Paste a link, or upload" {...props} className={`min-w-0 flex-1 ${className}`} />
        <UploadButton
          kind={kind} label={`Upload: ${label}`} onError={setError} onBusy={onBusy} onUploaded={(url, file) => { onChange(url); onFile?.(file); }}
          className="inline-flex min-w-[104px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0b7f79] px-3 text-[13px] font-semibold text-white transition hover:bg-[#096a65] disabled:cursor-wait disabled:opacity-80"
        >
          <FiUploadCloud size={15} aria-hidden="true" /> Upload
        </UploadButton>
      </div>
      {error && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
