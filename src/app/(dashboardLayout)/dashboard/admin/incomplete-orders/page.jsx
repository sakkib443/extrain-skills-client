"use client";

import { useCallback, useEffect, useState } from "react";
import { FiPhone, FiRefreshCw, FiSearch, FiShoppingCart, FiTrash2 } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("token") || ""}` });
const TABS = [
  ["incomplete", "Incomplete"],
  ["completed", "Ordered"],
  ["all", "All"],
];
const when = (date) =>
  new Date(date).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// People who started the landing-page order form. Incomplete ones have not pressed the order button yet.
const IncompleteOrdersPage = () => {
  const [leads, setLeads] = useState([]);
  const [status, setStatus] = useState("incomplete");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/orders/leads?status=${status}`, { headers: authHeader() });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setLeads(data.data);
    } catch (e) {
      setError(e.message || "Could not load the list");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id) => {
    if (!confirm("Delete this entry?")) return;
    const res = await fetch(`${API_URL}/api/orders/leads/${id}`, { method: "DELETE", headers: authHeader() });
    const data = await res.json();
    if (data.success) setLeads((list) => list.filter((lead) => lead._id !== id));
    else alert(data.message || "Could not delete");
  };

  const term = search.trim().toLowerCase();
  const shown = term
    ? leads.filter((l) => [l.name, l.phone, l.email, l.location, l.courseTitle].some((v) => v?.toLowerCase().includes(term)))
    : leads;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mb-6">
        <h1 className="outfit flex items-center gap-3 text-2xl font-bold text-gray-800">
          <FiShoppingCart className="text-[#41bfb8]" /> Incomplete Orders
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Saved as soon as someone types a phone number or email in the order form, even if they never press the order button.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex gap-2">
          {TABS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${status === value ? "bg-[#41bfb8] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, email"
              className="rounded-lg border border-gray-200 py-2 pl-10 pr-4 text-sm outline-none focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]"
            />
          </div>
          <button type="button" onClick={load} aria-label="Refresh" className="rounded-lg bg-gray-100 p-2 transition-colors hover:bg-gray-200">
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        {error ? (
          <p className="p-8 text-center text-red-600">{error}</p>
        ) : loading ? (
          <p className="p-8 text-center text-gray-500">Loading...</p>
        ) : shown.length === 0 ? (
          <p className="p-8 text-center text-gray-500">Nobody here yet.</p>
        ) : (
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                {["Time", "Name", "Phone", "Email", "Location", "Course", "Status", ""].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {shown.map((lead) => (
                <tr key={lead._id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-gray-500">{when(lead.updatedAt)}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{lead.name || "-"}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {lead.phone ? (
                      <span className="flex items-center gap-2">
                        {lead.phone}
                        <a href={`tel:${lead.phone}`} aria-label={`Call ${lead.phone}`} className="text-[#0b7f79] hover:text-[#41bfb8]"><FiPhone /></a>
                        <a href={`https://wa.me/88${lead.phone}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${lead.phone}`} className="text-[#25D366] hover:opacity-80"><FaWhatsapp /></a>
                      </span>
                    ) : "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{lead.email || "-"}</td>
                  <td className="px-4 py-3 text-gray-700">{lead.location || "-"}</td>
                  <td className="px-4 py-3 text-gray-700">{lead.courseTitle || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${lead.status === "completed" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                      {lead.status === "completed" ? "Ordered" : "Incomplete"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => remove(lead._id)} aria-label="Delete" className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600">
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default IncompleteOrdersPage;
