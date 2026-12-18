"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { API, authHeaders } from "@/components/Admin/course/adminUi";
import BlogForm from "./BlogForm";

export default function BlogEdit() {
  const { id } = useParams();
  const [state, setState] = useState({}); // { id, blog, error }

  useEffect(() => {
    let current = true;
    fetch(`${API}/blogs/manage/${id}`, { headers: authHeaders() })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message);
        return data.data;
      })
      .then((blog) => current && setState({ id, blog }))
      .catch((e) => current && setState({ id, error: e.message || "Could not load the post" }));
    return () => { current = false; };
  }, [id]);

  if (state.id !== id) return <div className="h-96 animate-pulse rounded-xl bg-slate-100" />;
  if (state.error) return <p className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center font-semibold text-slate-700">{state.error}</p>;
  return <BlogForm key={id} blog={state.blog} />;
}
