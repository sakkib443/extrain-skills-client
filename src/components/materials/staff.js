"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import { API, authHeaders } from "@/components/Admin/course/adminUi";
import { stateOf } from "@/components/Mentor/mentor";
import { inOrder } from "./folders";

// Loading and saving for the office's and the mentors' Batch Materials pages
export const call = async (path, method = "GET", body) => {
  const res = await fetch(`${API}${path}`, { method, headers: authHeaders(), body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || "Something went wrong. Try again.");
  return data;
};

// The same pages serve /dashboard/admin, /dashboard/training-manager and /dashboard/mentor
export const useBase = () => usePathname().match(/^\/dashboard\/([^/]+)\/batch-materials/) || ["", ""];

// The office sees every batch, a mentor only their own
export const loadBatches = async (role) => ((await call(role === "mentor" ? "/batches/my-batches" : "/batches")).data || []).map((b) => ({ ...b, status: stateOf(b) }));

// The batch in the address, with its class folders
export const useBatchFolders = () => {
  const { batchId } = useParams();
  const [root, role] = useBase();
  const [state, setState] = useState({ loading: true, error: "", batch: null, folders: [] });
  const load = useCallback(async () => {
    try {
      const [batches, classes] = await Promise.all([loadBatches(role), call(`/classes/batch/${batchId}`)]);
      const batch = batches.find((b) => b._id === batchId);
      setState({ loading: false, error: batch ? "" : "Batch not found", batch, folders: inOrder(classes.data || []) });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  }, [batchId, role]);
  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load, list: root, base: `${root}/${batchId}` };
};
