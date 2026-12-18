"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { FiArrowLeft, FiPlus, FiSave, FiTrash2 } from "react-icons/fi";
import { Button, Field, Section, inputClass, useToast } from "@/components/Admin/course/adminUi";
import UploadInput from "@/components/Shared/UploadInput";
import { call } from "./people";

const EMPTY = {
  name: "", designation: "", subject: "", image: "", banner: "", email: "", phone: "", linkedin: "", facebook: "", youtube: "",
  specialized_area: [], education_qualification: [], work_experience: [], training_experience: { years: "", students: "" }, details: "", lifeJourney: "",
};
const LISTS = [["specialized_area", "Skills", "UI/UX Design"], ["education_qualification", "Education", "B.Sc in Computer Science"], ["work_experience", "Work experience", "Senior developer at…"]];

// Adds a mentor's website profile; with an id in the address, edits that one. `own`: the signed-in mentor's own
export default function MentorForm({ own = false, onDone }) {
  const { id } = useParams();
  const router = useRouter();
  const list = `${usePathname().split("/").slice(0, 3).join("/")}/mentor`;
  const [form, setForm] = useState(id || own ? null : EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, toastNode] = useToast();

  useEffect(() => {
    if (id || own) call(`/mentors/${own ? "me" : id}`).then((m) => setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, m[k] ?? EMPTY[k]]))), (e) => setError(e.message));
  }, [id, own]);

  if (error) return <p className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center text-sm font-semibold text-slate-700">{error}</p>;
  if (!form) return <div className="h-96 animate-pulse rounded-xl bg-slate-100" />;
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const input = (key, label, { hint, ...props } = {}) => (
    <Field label={label} required={props.required} hint={hint}>
      <input aria-label={label} maxLength={300} value={form[key]} onChange={(e) => set(key, e.target.value)} className={inputClass} {...props} />
    </Field>
  );

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const lists = Object.fromEntries(LISTS.map(([k]) => [k, form[k].map((x) => x.trim()).filter(Boolean)]));
      await call(own ? "/mentors/me/update" : id ? `/mentors/${id}` : "/mentors/create-mentor", id || own ? "PATCH" : "POST", { ...form, ...lists });
      if (!own) return router.push(list);
      onDone(true);
    } catch (err) {
      toast(err.message, "error");
    }
    setSaving(false);
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {own ? <button type="button" onClick={() => onDone(false)} aria-label="Back to my profile" className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"><FiArrowLeft size={16} /></button> : <Link href={list} aria-label="Back to the mentors" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"><FiArrowLeft size={16} /></Link>}
          <div>
            <h1 className="text-2xl font-bold text-slate-900 outfit">{own ? "Edit profile" : id ? "Edit mentor" : "New mentor"}</h1>
            <p className="text-sm text-slate-500">{id && !own ? form.name : "The profile people see on the website"}</p>
          </div>
        </div>
        <Button variant="teal" type="submit" busy={saving}><FiSave size={15} /> {saving ? "Saving…" : id || own ? "Save changes" : "Add mentor"}</Button>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-2">
        <div className="space-y-4">
          <Section title="Profile">
            <div className="grid gap-4 sm:grid-cols-2">
              {input("name", "Name", { required: true, maxLength: 120 })}
              {input("designation", "Designation", { required: true, maxLength: 160, placeholder: "Lead Instructor" })}
              <div className="flex items-end gap-3 sm:col-span-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {form.image && <img src={form.image} alt="" className="h-[66px] w-[66px] shrink-0 rounded-lg bg-slate-100 object-cover object-top" />}
                <div className="min-w-0 flex-1"><Field label="Photo" required><UploadInput label="Photo" required maxLength={1000} value={form.image} onChange={(url) => set("image", url)} /></Field></div>
              </div>
              <div className="sm:col-span-2"><Field label="Cover photo" hint="Optional"><UploadInput label="Cover photo" maxLength={1000} value={form.banner} onChange={(url) => set("banner", url)} /></Field></div>
              {input("subject", "Subject", { hint: "Optional", maxLength: 160 })}
              <div className="grid grid-cols-2 gap-3">
                {[["years", "Years", "8"], ["students", "Students", "1500"]].map(([k, label, hint]) => (
                  <Field key={k} label={label}><input aria-label={label} maxLength={20} value={form.training_experience?.[k] || ""} placeholder={hint} onChange={(e) => set("training_experience", { ...form.training_experience, [k]: e.target.value })} className={inputClass} /></Field>
                ))}
              </div>
            </div>
          </Section>
          <Section title="About">
            <div className="space-y-4">
              {[["details", "About the mentor"], ["lifeJourney", "Life journey"]].map(([k, label]) => (
                <Field key={k} label={label} hint="Optional"><textarea aria-label={label} rows={5} maxLength={10000} value={form[k]} onChange={(e) => set(k, e.target.value)} className={inputClass} /></Field>
              ))}
            </div>
          </Section>
        </div>
        <div className="space-y-4">
          <Section title="Contact and links" text="All optional. The phone and the email show on the website.">
            <div className="grid gap-4 sm:grid-cols-2">
              {input("phone", "Phone", { type: "tel", maxLength: 30, placeholder: "01XXXXXXXXX" })}
              {input("email", "Email", { type: "email" })}
              {input("facebook", "Facebook", { type: "url", placeholder: "https://…" })}
              {input("linkedin", "LinkedIn", { type: "url", placeholder: "https://…" })}
              {input("youtube", "YouTube", { type: "url", placeholder: "https://…" })}
            </div>
          </Section>
          <Section title="Skills and experience">
            <div className="space-y-5">
              {LISTS.map(([key, label, hint]) => (
                <div key={key} className="space-y-2">
                  <p className="text-[13px] font-semibold text-slate-700">{label}</p>
                  {form[key].map((value, i) => (
                    <div key={i} className="flex gap-2">
                      <input aria-label={`${label} ${i + 1}`} maxLength={300} value={value} placeholder={hint} onChange={(e) => set(key, form[key].map((x, n) => (n === i ? e.target.value : x)))} className={inputClass} />
                      <button type="button" onClick={() => set(key, form[key].filter((_, n) => n !== i))} aria-label={`Remove ${label.toLowerCase()} ${i + 1}`} className="flex w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"><FiTrash2 size={15} /></button>
                    </div>
                  ))}
                  <button type="button" onClick={() => set(key, [...form[key], ""])} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-teal-700 transition hover:bg-teal-50"><FiPlus size={14} /> Add</button>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>
      {toastNode}
    </form>
  );
}
