"use client";

import { useState } from "react";
import { Button, Field, Section, inputClass, useToast } from "@/components/Admin/course/adminUi";
import { call } from "@/components/Admin/people/people";

const EMPTY = { currentPassword: "", newPassword: "", again: "" };

export default function ChangePassword() {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [toast, toastNode] = useToast();

  const save = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.again) return toast("The two new passwords are not the same", "error");
    setBusy(true);
    try {
      await call("/auth/change-password", "POST", { currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm(EMPTY);
      toast("Password changed");
    } catch (err) {
      toast(err.message, "error");
    }
    setBusy(false);
  };

  return (
    <Section title="Change password" text="Use the new one next time you log in.">
      <form onSubmit={save} className="space-y-4">
        {[["currentPassword", "Current password"], ["newPassword", "New password"], ["again", "New password again"]].map(([k, label]) => (
          <Field key={k} label={label}><input type="password" aria-label={label} required minLength={k === "currentPassword" ? undefined : 6} maxLength={50} autoComplete={k === "currentPassword" ? "current-password" : "new-password"} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={inputClass} /></Field>
        ))}
        <Button variant="teal" type="submit" busy={busy}>{busy ? "Changing…" : "Change password"}</Button>
      </form>
      {toastNode}
    </Section>
  );
}
