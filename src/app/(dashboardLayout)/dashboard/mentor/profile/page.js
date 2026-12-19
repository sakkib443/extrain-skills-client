"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiEdit2, FiExternalLink } from "react-icons/fi";
import { useToast } from "@/components/Admin/course/adminUi";
import MentorForm from "@/components/Admin/people/MentorForm";
import { mentorHref } from "@/lib/mentors";
import { call } from "@/components/Admin/people/people";
import MentorProfile from "@/components/Mentors/MentorProfile";
import { ErrorNote, Skeleton } from "@/components/User/ui";

const small = "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-semibold shadow transition";

// The mentor's profile as the website shows it; Edit profile opens the form in its place
export default function MentorProfilePage() {
  const [{ mentor, error }, setState] = useState({});
  const [editing, setEditing] = useState(false);
  const [toast, toastNode] = useToast();

  const load = () => call("/mentors/me").then((m) => setState({ mentor: m }), (e) => setState({ error: e.message }));
  useEffect(() => { load(); }, []);

  const done = (saved) => {
    setEditing(false);
    window.scrollTo(0, 0);
    if (!saved) return;
    load();
    toast("Profile saved");
    window.dispatchEvent(new Event("mentor-saved")); // the sidebar shows the name and photo too
  };

  if (editing) return <MentorForm own onDone={done} />;
  return (
    <div>
      <ErrorNote>{error}</ErrorNote>
      {!mentor && !error && <Skeleton className="h-[60vh]" />}
      {mentor && (
        <MentorProfile own mentor={mentor} corner={
          <div className="absolute right-3 top-3 flex gap-2 lg:right-5 lg:top-5">
            <Link href={mentorHref(mentor)} target="_blank" className={`${small} bg-white/95 text-slate-700 hover:text-teal-700`}><FiExternalLink size={13} aria-hidden="true" /> See on website</Link>
            <button type="button" onClick={() => { setEditing(true); window.scrollTo(0, 0); }} className={`${small} cursor-pointer bg-[#0b7f79] text-white hover:bg-[#096a65]`}><FiEdit2 size={13} aria-hidden="true" /> Edit profile</button>
          </div>
        } />
      )}
      {toastNode}
    </div>
  );
}
