"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { API, authHeaders } from "@/components/Admin/course/adminUi";
import BatchForm from "../../BatchForm";

const get = async (path) => {
  const res = await fetch(`${API}${path}`, { headers: authHeaders() });
  const data = await res.json().catch(() => ({}));
  if (!data.success) throw new Error(data.message || "Could not load the batch");
  return data.data;
};

export default function EditBatchPage() {
  const id = decodeURIComponent(useParams().id);
  const [state, setState] = useState({}); // { id, batch, error }

  useEffect(() => {
    let current = true;
    (async () => {
      try {
        const batch = await get(`/batches/${encodeURIComponent(id)}`);
        if (current) setState({ id, batch });
      } catch (e) {
        if (current) setState({ id, error: e.message });
      }
    })();
    return () => { current = false; };
  }, [id]);

  if (state.id !== id) return <div className="h-96 animate-pulse rounded-xl bg-slate-100" />;
  if (state.error) return <p className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center font-semibold text-slate-700">{state.error}</p>;
  return <BatchForm key={id} batch={state.batch} />;
}
