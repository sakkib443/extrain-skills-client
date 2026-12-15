'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FiCalendar, FiCheck, FiCopy, FiHash, FiHelpCircle, FiLock, FiMail, FiPhone, FiUser } from 'react-icons/fi';
import ChangePasswordForm from '@/components/dashboard/ChangePasswordForm';
import { dateText, request } from '@/components/User/student';
import { Badge, Card, CardHead, ErrorNote, PageTitle, Skeleton } from '@/components/User/ui';

export default function Profile() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let stored = {};
    try { stored = JSON.parse(localStorage.getItem('user') || '{}'); } catch { /* signed-in check runs first */ }
    if (!stored.id) return;
    request(`/user/${encodeURIComponent(stored.id)}`)
      .then((r) => setMe(r.data))
      .catch((e) => {
        setMe(stored);
        setError(e.message || 'Could not load your details');
      });
  }, []);

  const name = me ? `${me.firstName || ''} ${me.lastName || ''}`.trim() || 'Student' : '';
  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(me.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* the id stays visible to copy by hand */ }
  };

  return (
    <div className="w-full space-y-4">
      <PageTitle title="Profile" note="Your details and password" />
      <ErrorNote>{error}</ErrorNote>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="relative overflow-hidden">
          <div className="h-24 bg-gradient-to-br from-teal-600 via-teal-500 to-emerald-500">
            <div className="h-full w-full bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:16px_16px]" />
          </div>
          <div className="-mt-12 flex flex-col items-center px-5 pb-6 text-center">
            {me?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={me.image} alt="" className="h-24 w-24 rounded-2xl object-cover shadow-lg ring-4 ring-white" />
            ) : (
              <span className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white text-3xl font-bold text-teal-600 shadow-lg ring-4 ring-white outfit">
                {me ? name.charAt(0).toUpperCase() : ''}
              </span>
            )}
            {me ? (
              <>
                <h2 className="mt-4 text-xl font-bold text-slate-900 outfit">{name}</h2>
                <p className="text-sm text-slate-500">{me.email}</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <Badge tone="teal">Student</Badge>
                  <Badge tone={me.status === 'active' ? 'emerald' : 'slate'}>{me.status === 'active' ? 'Active' : me.status || 'Active'}</Badge>
                </div>
                {me.id && (
                  <button onClick={copyId} className="group mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 ring-1 ring-inset ring-slate-200/70 transition hover:bg-teal-50 hover:text-teal-700" title="Copy your student ID">
                    <FiHash size={12} aria-hidden="true" /> <span className="font-mono">{me.id}</span>
                    {copied ? <FiCheck size={12} className="text-emerald-600" aria-label="Copied" /> : <FiCopy size={12} className="text-slate-400 group-hover:text-teal-600" aria-hidden="true" />}
                  </button>
                )}
              </>
            ) : (
              <div className="mt-4 w-full space-y-2"><Skeleton className="mx-auto h-6 w-40" /><Skeleton className="mx-auto h-4 w-52" /></div>
            )}
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHead title="Personal details" note="These are on your invoices and certificates" />
            <dl className="mt-3 grid border-t border-slate-100 sm:grid-cols-2">
              <Field Icon={FiUser} label="Full name" value={name} me={me} />
              <Field Icon={FiMail} label="Email" value={me?.email} me={me} />
              <Field Icon={FiPhone} label="Phone" value={me?.phoneNumber} me={me} />
              <Field Icon={FiCalendar} label="Member since" value={me?.createdAt && dateText(me.createdAt)} me={me} />
            </dl>
            <Link href="/dashboard/user/support" className="flex items-center gap-2 border-t border-slate-100 px-4 py-3 text-sm text-slate-500 transition hover:bg-slate-50/70 hover:text-teal-700">
              <FiHelpCircle size={14} aria-hidden="true" /> Need to change your name, phone or email? Ask us from Support.
            </Link>
          </Card>

          <Card>
            <CardHead title={<span className="inline-flex items-center gap-2"><FiLock size={15} className="text-slate-400" aria-hidden="true" /> Password</span>} note="Use at least 6 characters you do not use anywhere else" />
            <div className="p-4 pt-3">
              <ChangePasswordForm />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

const Field = ({ Icon, label, value, me }) => (
  <div className="flex items-start gap-3 border-b border-slate-100 px-4 py-3.5 sm:odd:border-r">
    <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400"><Icon size={14} aria-hidden="true" /></span>
    <div className="min-w-0">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-slate-800">{me ? value || <span className="font-normal text-slate-400">Not given</span> : <Skeleton className="mt-1 h-4 w-32" />}</dd>
    </div>
  </div>
);
