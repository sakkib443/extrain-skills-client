"use client";

import { useState } from "react";
import { FiLoader, FiLock } from "react-icons/fi";
import API_BASE_URL from "@/config/api";

const FIELDS = [
  ["currentPassword", "Current password", "current-password"],
  ["newPassword", "New password", "new-password"],
  ["confirmPassword", "Confirm new password", "new-password"],
];
const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Students who joined from an order start with their phone number as the password; this lets them change it
const ChangePasswordForm = () => {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // [ok, text]

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 6) return setMessage([false, "The new password must be at least 6 characters."]);
    if (form.newPassword !== form.confirmPassword) return setMessage([false, "The two new passwords do not match."]);
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setForm(EMPTY);
      setMessage([true, "Password changed. Use the new one next time you log in."]);
    } catch (err) {
      setMessage([false, err.message || "Could not change the password."]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4 md:grid-cols-3">
      {FIELDS.map(([name, label, autoComplete]) => (
        <label key={name} className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-600">{label}</span>
          <span className="relative block">
            <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              name={name}
              autoComplete={autoComplete}
              required
              value={form[name]}
              onChange={(e) => setForm({ ...form, [name]: e.target.value })}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 outline-none focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20"
            />
          </span>
        </label>
      ))}
      <div className="flex flex-wrap items-center gap-4 md:col-span-3">
        <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-xl bg-[#41bfb8] px-6 py-3 font-semibold text-white transition hover:bg-[#38a89d] disabled:opacity-70">
          {saving && <FiLoader className="animate-spin" />} Change Password
        </button>
        {message && <p role="status" className={`text-sm font-medium ${message[0] ? "text-green-600" : "text-red-600"}`}>{message[1]}</p>}
      </div>
    </form>
  );
};

export default ChangePasswordForm;
