"use client";

import { useState } from "react";
import { FiCopy, FiEye, FiEyeOff, FiRefreshCw } from "react-icons/fi";
import { Button, ConfirmBox, Field, Modal, inputClass } from "@/components/Admin/course/adminUi";
import { ROLES, STATUSES, call, me, nameOf } from "./people";

// Easy to read out on the phone: no 0/O or 1/l
const newPassword = () => {
  const letters = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return [...crypto.getRandomValues(new Uint32Array(10))].map((n) => letters[n % letters.length]).join("");
};

function PasswordInput({ value, onChange, label = "Password" }) {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  const icon = "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40";
  const copy = async () => {
    await navigator.clipboard?.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <Field label={label} required hint={copied ? "Copied" : "At least 6 characters"}>
      <div className="relative">
        <input aria-label={label} required minLength={6} maxLength={50} type={shown ? "text" : "password"} autoComplete="new-password" value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} pr-28`} />
        <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2">
          <button type="button" onClick={() => { onChange(newPassword()); setShown(true); }} aria-label="Make a password" title="Make a password" className={icon}><FiRefreshCw size={14} /></button>
          <button type="button" onClick={copy} disabled={!value} aria-label="Copy the password" title="Copy" className={icon}><FiCopy size={14} /></button>
          <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide the password" : "Show the password"} title={shown ? "Hide" : "Show"} className={icon}>{shown ? <FiEyeOff size={15} /> : <FiEye size={15} />}</button>
        </div>
      </div>
    </Field>
  );
}

const useSave = (work, onDone) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = async (e) => {
    e?.preventDefault?.();
    setBusy(true);
    setError("");
    try {
      await work();
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return { busy, error, save };
};

const Problem = ({ children }) => (children ? <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">{children}</p> : null);
const Footer = ({ busy, label, onClose }) => (
  <div className="flex justify-end gap-2 pt-1">
    <Button variant="light" onClick={onClose}>Cancel</Button>
    <Button variant="teal" type="submit" busy={busy}>{busy ? "Saving…" : label}</Button>
  </div>
);

// Adds someone, or edits `person`. `mentor` is a website profile that gets its login here.
function PersonForm({ person, mentor, role = "student", roles, onClose, onSaved }) {
  const [first, ...rest] = (mentor?.name || "").split(" ");
  const [form, setForm] = useState({
    firstName: person?.firstName || first, lastName: person?.lastName || rest.join(" "),
    email: person?.email || mentor?.email || "", phoneNumber: person?.phoneNumber || mentor?.phone || "",
    role: person?.role || role, status: person?.status || "active", password: "",
  });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target ? e.target.value : e }));
  const { password, ...details } = form;
  const { busy, error, save } = useSave(
    () => (person ? call(`/user/people/${person._id}`, "PATCH", details) : call("/user/people", "POST", { ...details, password, ...(mentor && { mentorId: mentor._id }) })),
    () => onSaved(person ? "Saved" : `${form.firstName} is added`),
  );
  const self = person && person.id === me().id;
  const choices = Object.keys(ROLES).filter((r) => r === form.role || ((roles ? roles.includes(r) : r !== "parent") && (r !== "superAdmin" || me().role === "superAdmin")));

  return (
    <Modal title={person ? "Edit details" : mentor ? "Give a login" : "Add a person"} subtitle={person ? nameOf(person) : mentor ? `${mentor.name} can then open the mentor dashboard` : "They log in with the phone number or the email"} onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Problem>{error}</Problem>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" required><input aria-label="First name" required maxLength={60} value={form.firstName} onChange={set("firstName")} className={inputClass} /></Field>
          <Field label="Last name"><input aria-label="Last name" maxLength={60} value={form.lastName} onChange={set("lastName")} className={inputClass} /></Field>
          <Field label="Phone"><input aria-label="Phone" type="tel" maxLength={30} value={form.phoneNumber} onChange={set("phoneNumber")} placeholder="01XXXXXXXXX" className={inputClass} /></Field>
          <Field label="Email"><input aria-label="Email" type="email" maxLength={120} value={form.email} onChange={set("email")} className={inputClass} /></Field>
          {!mentor && (
            <Field label="Role">
              <select aria-label="Role" value={form.role} onChange={set("role")} disabled={self} className={`${inputClass} py-[9px] leading-[1.3]`}>{choices.map((r) => <option key={r} value={r}>{ROLES[r]}</option>)}</select>
            </Field>
          )}
          <Field label="Status">
            <select aria-label="Status" value={form.status} onChange={set("status")} disabled={self} className={`${inputClass} py-[9px] leading-[1.3]`}>{Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </Field>
        </div>
        {!person && <PasswordInput value={password} onChange={set("password")} />}
        <Footer busy={busy} label={person ? "Save changes" : mentor ? "Create login" : "Add"} onClose={onClose} />
      </form>
    </Modal>
  );
}

function PasswordForm({ person, onClose, onSaved }) {
  const [password, setPassword] = useState("");
  const { busy, error, save } = useSave(() => call(`/user/people/${person._id}/password`, "PATCH", { password }), () => onSaved("Password changed"));
  return (
    <Modal title="Change password" subtitle={nameOf(person)} size="sm" onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Problem>{error}</Problem>
        <PasswordInput label="New password" value={password} onChange={setPassword} />
        <p className="text-[13px] leading-relaxed text-slate-500">{person.id === me().id ? "Use the new password the next time you log in." : "The old password stops working and they are signed out everywhere. Give them the new one yourself."}</p>
        <Footer busy={busy} label="Change password" onClose={onClose} />
      </form>
    </Modal>
  );
}

// Deletes an account, or with `mentor` the website profile together with its login
function DeletePerson({ person, mentor, onClose, onSaved }) {
  const { busy, error, save } = useSave(() => call(mentor ? `/mentors/${mentor._id}` : `/user/people/${person._id}`, "DELETE"), () => onSaved("Deleted"));
  const courses = person?.courses?.length;
  const text = mentor
    ? `The profile goes away from the website${person?.role === "mentor" ? " and they can no longer log in" : ""}. This cannot be undone.`
    : `They can no longer log in${courses ? `, and lose access to ${courses === 1 ? "their course" : `their ${courses} courses`}` : ""}.`;
  return <ConfirmBox title={`Delete ${mentor ? mentor.name : nameOf(person)}?`} text={error || text} busy={busy} onConfirm={save} onCancel={onClose} />;
}

// Shows whichever dialog is open: { type: "form" | "password" | "delete", person, mentor }
export function Dialogs({ open, role, roles, onClose, onSaved }) {
  if (!open) return null;
  const props = { ...open, onClose, onSaved };
  if (open.type === "password") return <PasswordForm {...props} />;
  if (open.type === "delete") return <DeletePerson {...props} />;
  return <PersonForm {...props} role={role} roles={roles} />;
}
