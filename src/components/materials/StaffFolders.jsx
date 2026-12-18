"use client";

import { useState } from "react";
import Link from "next/link";
import { FiArrowLeft, FiEdit2, FiFolderPlus, FiTrash2 } from "react-icons/fi";
import { ConfirmBox, useToast } from "@/components/Admin/course/adminUi";
import FolderGrid from "./FolderGrid";
import { call, useBatchFolders } from "./staff";

const add = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b7f79] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#096a65]";
const icon = "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition";

// One batch: its class folders, and the button that makes the next one
export default function StaffFolders() {
  const { loading, error, batch, folders, reload, list, base } = useBatchFolders();
  const [toast, toastNode] = useToast();
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      await call(`/classes/${removing._id}`, "DELETE");
      toast("Folder deleted");
      setRemoving(null);
      reload();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="h-72 animate-pulse rounded-xl bg-slate-100" />;
  if (error) return <p className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center text-sm font-semibold text-slate-700">{error}</p>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <Link href={list} aria-label="Back to the batches" className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"><FiArrowLeft size={16} /></Link>
          <div className="min-w-0">
            <h1 className="text-xl font-bold leading-snug text-slate-900 outfit sm:text-2xl">{batch.name || batch.courseName}</h1>
            <p className="mt-1 text-sm text-slate-500"><span className="font-mono font-semibold text-teal-700">{batch.id}</span>{[batch.classDays?.map((d) => d.slice(0, 3)).join(", "), batch.classTime].filter(Boolean).map((t) => ` · ${t}`)}</p>
          </div>
        </div>
        {folders.length > 0 && <Link href={`${base}/create`} className={add}><FiFolderPlus size={16} aria-hidden="true" /> New class folder</Link>}
      </div>

      {folders.length ? (
        <FolderGrid
          folders={folders}
          base={base}
          actions={(c) => (
            <>
              <Link href={`${base}/${c._id}/edit`} aria-label={`Edit class ${c.number}`} title="Edit" className={`${icon} hover:bg-teal-50 hover:text-teal-700`}><FiEdit2 size={15} /></Link>
              <button type="button" onClick={() => setRemoving(c)} aria-label={`Delete class ${c.number}`} title="Delete" className={`${icon} hover:bg-rose-50 hover:text-rose-600`}><FiTrash2 size={15} /></button>
            </>
          )}
        />
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-16 text-center">
          <FiFolderPlus className="mx-auto text-slate-300" size={34} aria-hidden="true" />
          <p className="mt-3 font-semibold text-slate-700">No class folder yet</p>
          <p className="mb-5 mt-1 text-sm text-slate-500">Make the folder of the first class and add its topics, files, link and recording.</p>
          <Link href={`${base}/create`} className={add}>Create Class 1</Link>
        </div>
      )}
      {removing && <ConfirmBox title={`Delete Class ${removing.number}?`} text="The folder and everything in it will go away for the students of this batch too." busy={busy} onConfirm={remove} onCancel={() => setRemoving(null)} />}
      {toastNode}
    </div>
  );
}
