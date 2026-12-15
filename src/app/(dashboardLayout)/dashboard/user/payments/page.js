'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { FiCheck, FiClock, FiCopy, FiCreditCard, FiDownload, FiFileText, FiHelpCircle, FiLoader, FiRotateCcw } from 'react-icons/fi';
import { API, channelOf, dateText, paidOf, request, taka, TZ, useStudent } from '@/components/User/student';
import { Badge, Button, Card, CardHead, CourseThumb, Empty, ErrorNote, PageTitle, Skeleton, StatStrip } from '@/components/User/ui';

const PAY_STATE = {
  paid: { label: 'Paid', tone: 'emerald' },
  partial: { label: 'Part paid', tone: 'sky' },
  pending: { label: 'Being checked', tone: 'amber' },
  refunded: { label: 'Refunded', tone: 'slate' },
  failed: { label: 'Failed', tone: 'rose' },
};
const INST_STATE = {
  paid: { label: 'Paid', tone: 'emerald' },
  due: { label: 'Due', tone: 'amber' },
  overdue: { label: 'Overdue', tone: 'rose' },
  upcoming: { label: 'Upcoming', tone: 'slate' },
};

const stateOf = (e) => {
  const p = e.payment || {};
  if (p.status === 'refunded') return 'refunded';
  if (p.status === 'failed') return 'failed';
  if (p.status === 'paid') return 'paid';
  return paidOf(e) > 0 ? 'partial' : 'pending';
};
const fullTime = (d) => `${dateText(d)}, ${new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ })}`;

export default function Payments() {
  const { loading, error, enrollments, reload } = useStudent();
  const [installments, setInstallments] = useState([]);

  useEffect(() => {
    request('/installments/my').then((r) => setInstallments(r.data || [])).catch(() => setInstallments([]));
  }, []);

  const view = useMemo(() => {
    const list = [...enrollments].sort((a, b) => new Date(b.payment?.paidAt || b.createdAt) - new Date(a.payment?.paidAt || a.createdAt));
    const paid = list.reduce((s, e) => s + paidOf(e), 0);
    const open = list.filter((e) => !['refunded', 'failed'].includes(stateOf(e)) && e.status !== 'cancelled');
    const due = open.reduce((s, e) => s + Math.max(0, (e.payment?.amount || 0) - paidOf(e)), 0);
    const checking = open.filter((e) => stateOf(e) === 'pending').length;
    const nextInst = installments.find((i) => i.status !== 'paid');
    const last = list.find((e) => paidOf(e) > 0);
    return { list, paid, due, checking, nextInst, last, paidCount: list.filter((e) => paidOf(e) > 0).length };
  }, [enrollments, installments]);

  const stats = [
    { label: 'Total paid', Icon: FiCreditCard, tint: 'bg-emerald-50 text-emerald-600', value: taka(view.paid), note: `${view.paidCount} payment${view.paidCount === 1 ? '' : 's'}` },
    {
      label: 'Due', Icon: FiClock, tint: 'bg-amber-50 text-amber-600', value: taka(view.due),
      note: view.nextInst ? `Next: ${taka(view.nextInst.amount)} by ${dateText(view.nextInst.dueDate, { year: undefined })}` : view.checking ? `${view.checking} being checked` : 'Nothing due',
    },
    {
      label: 'Last payment', Icon: FiFileText, tint: 'bg-sky-50 text-sky-600',
      value: view.last ? dateText(view.last.payment?.paidAt || view.last.createdAt, { year: undefined }) : '—',
      note: view.last ? `${channelOf(view.last)} · ${taka(paidOf(view.last))}` : 'No payment yet',
    },
  ];

  return (
    <div className="w-full space-y-4">
      <PageTitle title="Payments" note="Your payments, receipts and invoices" onRefresh={reload} loading={loading} />
      <ErrorNote>{error}</ErrorNote>
      <StatStrip stats={stats} loading={loading} />

      {installments.length > 0 && (
        <Card>
          <CardHead
            title="Installments"
            note={`${installments.filter((i) => i.status === 'paid').length} of ${installments.length} paid`}
            action={<Button href="/dashboard/user/payments/installments" variant="ghost">Pay an installment →</Button>}
          />
          <ol className="mt-3 grid gap-px overflow-hidden border-t border-slate-100 bg-slate-100 sm:grid-cols-2 lg:grid-cols-4">
            {installments.map((i) => (
              <li key={i._id} className="bg-white px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-slate-500">#{i.installmentNumber} · {i.courseId?.title}</p>
                  <Badge tone={INST_STATE[i.status]?.tone || 'slate'}>{INST_STATE[i.status]?.label || i.status}</Badge>
                </div>
                <p className="mt-1.5 text-lg font-bold text-slate-900 outfit">{taka(i.amount)}</p>
                <p className="text-xs text-slate-500">{i.status === 'paid' && i.paidDate ? `Paid ${dateText(i.paidDate)}` : `Due by ${dateText(i.dueDate)}`}</p>
              </li>
            ))}
          </ol>
        </Card>
      )}

      <div className="flex items-end justify-between gap-3 pt-2">
        <h2 className="text-base font-semibold text-slate-800 outfit">Payment history</h2>
        {!loading && view.list.length > 0 && <p className="text-sm text-slate-500">{view.list.length} order{view.list.length === 1 ? '' : 's'}</p>}
      </div>

      {loading && <Skeleton className="h-48" />}
      {!loading && !error && view.list.length === 0 && (
        <Card>
          <Empty Icon={FiCreditCard} title="No payment yet" text="When you pay for a course, the receipt and invoice show here." action={<Button href="/courses">Browse courses</Button>} />
        </Card>
      )}
      {!loading && view.list.map((e) => <Receipt key={e._id} e={e} />)}

      <Link href="/dashboard/user/support" className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm transition hover:border-teal-200 hover:bg-teal-50/30">
        <FiHelpCircle size={17} className="flex-shrink-0 text-teal-600" aria-hidden="true" />
        <span><span className="font-semibold text-slate-800">A problem with a payment?</span> Send us the transaction ID and we will sort it out.</span>
      </Link>
    </div>
  );
}

function Receipt({ e }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');
  const [failed, setFailed] = useState('');
  const p = e.payment || {};
  const g = p.gatewayData || {};
  const state = stateOf(e);
  const txn = g.bankTranId || p.transactionId || '';
  const ref = g.tranId || '';

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(''), 1500);
    } catch { /* the text stays visible to copy by hand */ }
  };

  const invoice = async () => {
    setBusy(true);
    setFailed('');
    try {
      const res = await fetch(`${API}/invoice/download/${e._id}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` } });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = Object.assign(document.createElement('a'), { href: url, download: `invoice-${(e.courseId?.slug || 'course').slice(0, 40)}.pdf` });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setFailed('Could not get the invoice. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
        <CourseThumb course={e.courseId} className="h-12 w-16" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-snug text-slate-900">{e.courseId?.title}</p>
          <p className="mt-0.5 text-xs text-slate-500">Ordered {fullTime(e.createdAt)}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-slate-900 outfit">{taka(p.amount)}</p>
          <Badge tone={PAY_STATE[state].tone} className="mt-1">{state === 'paid' && <FiCheck size={11} aria-hidden="true" />}{PAY_STATE[state].label}</Badge>
        </div>
      </div>

      {/* A torn-receipt line */}
      <div className="relative mx-4 border-t border-dashed border-slate-200 sm:mx-5" aria-hidden="true">
        <span className="absolute -left-[24px] -top-2 sm:-left-[28px] h-4 w-4 rounded-full border border-slate-200/70 bg-[#f8fafb]" />
        <span className="absolute -right-[24px] -top-2 sm:-right-[28px] h-4 w-4 rounded-full border border-slate-200/70 bg-[#f8fafb]" />
      </div>

      <dl className="grid gap-x-6 gap-y-3 p-4 text-sm sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
        <Field label="Paid with">{channelOf(e)}</Field>
        <Field label="Paid on">{p.paidAt ? fullTime(p.paidAt) : state === 'pending' ? 'Not yet' : '—'}</Field>
        <Field label="Transaction ID">
          {txn ? (
            <button onClick={() => copy(txn)} className="group inline-flex max-w-full items-center gap-1.5 font-mono text-[13px] text-slate-800 hover:text-teal-700" title="Copy">
              <span className="truncate">{txn}</span>
              {copied === txn ? <FiCheck size={12} className="flex-shrink-0 text-emerald-600" aria-label="Copied" /> : <FiCopy size={12} className="flex-shrink-0 text-slate-400 group-hover:text-teal-600" aria-hidden="true" />}
            </button>
          ) : '—'}
        </Field>
        <Field label="Payment reference">
          {ref ? <span className="block truncate font-mono text-[13px]" title={ref}>{ref}</span> : '—'}
        </Field>
      </dl>

      {state === 'pending' && (
        <p className="mx-4 mb-4 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800 sm:mx-5">
          <FiClock size={15} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          We are checking this payment. It is usually done within a few hours, and your course opens right after.
        </p>
      )}
      {state === 'refunded' && (
        <p className="mx-4 mb-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-600 sm:mx-5">
          <FiRotateCcw size={15} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          This payment was refunded{p.refundedAt ? ` on ${dateText(p.refundedAt)}` : ''}.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 sm:px-5">
        <p className="text-xs text-slate-500">{failed || (e.batchId?.name ? `Batch: ${e.batchId.name}` : ' ')}</p>
        {paidOf(e) > 0 && (
          <Button variant="light" onClick={invoice} disabled={busy} className="!py-1.5">
            {busy ? <FiLoader size={13} className="animate-spin" aria-hidden="true" /> : <FiDownload size={13} aria-hidden="true" />} Invoice
          </Button>
        )}
      </div>
    </Card>
  );
}

const Field = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</dt>
    <dd className="mt-1 truncate font-medium text-slate-800">{children}</dd>
  </div>
);
