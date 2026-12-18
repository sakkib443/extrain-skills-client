"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FiBell, FiEdit2 } from "react-icons/fi";
import { Button, useToast } from "@/components/Admin/course/adminUi";
import FolderView from "./FolderView";
import { call, useBatchFolders } from "./staff";

// A class folder as the students see it, with Edit and Notify on top
export default function StaffFolder() {
  const { classId } = useParams();
  const { loading, error, batch, folders, base } = useBatchFolders();
  const [toast, toastNode] = useToast();
  const [busy, setBusy] = useState(false);
  const folder = folders.find((f) => f._id === classId);

  const notify = async () => {
    setBusy(true);
    try {
      const { notified } = await call(`/classes/${classId}/send-to-students`, "PATCH");
      toast(notified ? `${notified} student${notified > 1 ? "s" : ""} notified` : "No student is in this batch yet", notified ? "success" : "info");
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="h-96 animate-pulse rounded-xl bg-slate-100" />;
  if (error || !folder) return <p className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center text-sm font-semibold text-slate-700">{error || "Class folder not found"}</p>;
  return (
    <>
      <FolderView
        key={classId}
        folder={folder}
        folders={folders}
        base={base}
        batch={batch.id}
        time={batch.classTime}
        actions={
          <>
            <Button variant="light" busy={busy} onClick={notify}><FiBell size={14} /> {busy ? "Sending…" : "Notify students"}</Button>
            <Link href={`${base}/${classId}/edit`} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"><FiEdit2 size={14} /> Edit</Link>
          </>
        }
      />
      {toastNode}
    </>
  );
}
