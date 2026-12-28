'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';
import {
  FiBookOpen, FiCheck, FiCheckCircle, FiCopy, FiCornerUpLeft, FiCreditCard, FiEdit2, FiExternalLink,
  FiMail, FiPhone, FiShoppingBag, FiSlash, FiTrash2, FiUser, FiX, FiXCircle, FiAlertCircle, FiArrowRight,
} from 'react-icons/fi';
import OrderEditForm from './OrderEditForm';
import {
  ORDER, PAYMENT, Pill, channelOf, dateText, dateTimeText, fullName, methodLabel, orderState, paidOf, paymentState, taka,
} from './orderUtils';

const Copy = ({ value }) => {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => { navigator.clipboard?.writeText(value); setDone(true); setTimeout(() => setDone(false), 1200); }}
      className="ml-1.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      aria-label="Copy"
      title={done ? 'Copied' : 'Copy'}
    >
      {done ? <FiCheck size={12} className="text-emerald-600" /> : <FiCopy size={12} />}
    </button>
  );
};

export const Section = ({ title, Icon, children }) => (
  <section className="px-6 py-5">
    <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
      <Icon size={13} aria-hidden="true" /> {title}
    </h3>
    {children}
  </section>
);

// Rows with an empty value are left out, so the statement only ever shows what is known
export const Rows = ({ rows }) => (
  <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200/70">
    {rows.filter((r) => r.value !== undefined && r.value !== null && r.value !== '').map((r) => (
      <div key={r.label} className="flex items-start justify-between gap-4 px-3.5 py-2.5 text-sm">
        <dt className="shrink-0 text-slate-500">{r.label}</dt>
        <dd className={`flex min-w-0 items-center justify-end text-right font-medium text-slate-800 ${r.mono ? 'font-mono text-[13px]' : ''}`}>
          <span className="break-all">{r.value}</span>
          {r.copy && <Copy value={String(r.value)} />}
        </dd>
      </div>
    ))}
  </dl>
);

const TONE = {
  slate: 'bg-slate-100 text-slate-500',
  teal: 'bg-teal-100 text-teal-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  rose: 'bg-rose-100 text-rose-600',
  amber: 'bg-amber-100 text-amber-700',
};

// Everything that happened to one order, oldest first
const timelineOf = (o, inst, state) => {
  const p = o.payment || {};
  const g = p.gatewayData || {};
  const online = p.method === 'sslcommerz';
  const items = [{ at: o.createdAt, title: 'Order placed', text: `${o.courseId?.title || 'Course'} · ${taka(p.amount)}${g.coupon ? ` (coupon ${g.coupon}, ${taka(g.couponDiscount)} off)` : ''}`, tone: 'slate', Icon: FiShoppingBag }];

  for (const e of g.events || []) {
    items.push(e.type === 'failed'
      ? { at: e.at, title: 'Payment failed', text: e.reason || 'The payment did not go through', tone: 'rose', Icon: FiXCircle }
      : { at: e.at, title: 'Left the payment page', text: e.reason || 'Closed the SSLCommerz page without paying', tone: 'slate', Icon: FiCornerUpLeft });
  }
  if (p.status === 'paid' && p.paidAt) {
    items.push({ at: p.paidAt, title: 'Payment received', text: `${taka(p.amount)} by ${methodLabel(p)}`, tone: 'emerald', Icon: FiCreditCard });
  }
  for (const i of inst.filter((x) => x.status === 'paid' && x.paidDate)) {
    items.push({ at: i.paidDate, title: `Instalment ${i.installmentNumber || ''} paid`.replace('  ', ' '), text: `${taka(i.amount)}${i.transactionId ? ` · ${i.transactionId}` : ''}`, tone: 'emerald', Icon: FiCreditCard });
  }
  if (state === 'confirmed') {
    items.push({
      at: p.paidAt || o.updatedAt,
      title: 'Order confirmed',
      text: online && p.status === 'paid' ? 'Automatically, the moment SSLCommerz confirmed the payment' : 'Confirmed by an admin',
      tone: 'teal',
      Icon: FiCheckCircle,
    });
  }
  if (state === 'cancelled') items.push({ at: o.updatedAt, title: 'Order cancelled', text: '', tone: 'slate', Icon: FiSlash });
  // Stable sort: a payment and its confirmation share a moment and stay in that order
  return items.map((x, i) => ({ ...x, i })).sort((a, b) => new Date(a.at) - new Date(b.at) || a.i - b.i);
};

/**
 * The full story of one order, in a panel from the right. With onSave it can also be edited.
 * children: extra sections shown under the money (the Enrollments page adds learning and password).
 * actions: buttons for the footer, in place of confirm / cancel / delete.
 */
export default function OrderStatement({
  order, number, installments = [], busy, onClose, onConfirm, onCancel, onDelete, onSave,
  title = 'Order statement', children, actions, enrollmentHref,
}) {
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    // Escape leaves the form first, then closes the panel
    const onKey = (e) => e.key === 'Escape' && (editing ? setEditing(false) : onClose());
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, editing]);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; };
  }, []);

  const save = async (changes) => {
    const ok = await onSave(changes);
    if (ok === true) setEditing(false);
    return ok;
  };

  const o = order;
  const p = o.payment || {};
  const g = p.gatewayData || {};
  const student = o.studentId || {};
  const name = fullName(student);
  const state = orderState(o);
  const pay = paymentState(o, installments);
  const total = p.amount || 0;
  const paid = paidOf(o, installments);
  const due = Math.max(total - paid, 0);
  const online = p.method === 'sslcommerz';
  const phone = student.phoneNumber || '';
  const whatsapp = phone.replace(/\D/g, '').replace(/^0/, '880');
  const timeline = timelineOf(o, installments, state);
  const fee = g.storeAmount !== undefined && p.status === 'paid' ? Math.round((total - g.storeAmount) * 100) / 100 : null;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true" aria-label={`Order ${number}`}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px] animate-[stFade_200ms_ease-out]" />

      <div className="relative flex h-full w-full max-w-[520px] flex-col bg-white shadow-2xl animate-[stSlide_260ms_cubic-bezier(0.2,0.8,0.2,1)]">
        {/* Header */}
        <div className="border-b border-slate-100 px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">{editing ? 'Edit order' : title}</p>
              <h2 className="mt-0.5 font-mono text-xl font-semibold text-slate-900">{number}</h2>
              <p className="mt-1 text-xs text-slate-500">Placed {dateTimeText(o.createdAt)}</p>
            </div>
            <div className="flex items-center gap-1">
              {onSave && state !== 'deleted' && !editing && (
                <button type="button" onClick={() => setEditing(true)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700">
                  <FiEdit2 size={14} /> Edit
                </button>
              )}
              <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
                <FiX size={18} />
              </button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Order</span><Pill state={ORDER[state]} />
            <span className="ml-2">Payment</span><Pill state={PAYMENT[pay]} />
          </div>
        </div>

        {editing ? (
          <OrderEditForm order={o} installments={installments} busy={busy} onSave={save} onCancel={() => setEditing(false)} />
        ) : (
        <>
        <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
          {/* Money at a glance */}
          <div className="px-6 py-5">
            <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-lg border border-slate-200/70 bg-slate-50/50">
              {[['Total', total, 'text-slate-900'], ['Paid', paid, 'text-emerald-700'], ['Due', due, due ? 'text-amber-700' : 'text-slate-400']].map(([label, value, cls]) => (
                <div key={label} className="px-4 py-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</p>
                  <p className={`mt-1 text-lg font-semibold tabular-nums ${cls}`}>{taka(value)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
              <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${total ? Math.min((paid / total) * 100, 100) : 0}%` }} />
            </div>
            {pay === 'verify' && state === 'pending' && (
              <p className="mt-3 flex gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-800">
                <FiAlertCircle size={14} className="mt-0.5 shrink-0" />
                Paid by hand. Match the transaction ID below with your {p.method === 'bkash' ? 'bKash' : 'bKash or Nagad'} account before confirming.
              </p>
            )}
          </div>

          {children}

          <Section title="Customer" Icon={FiUser}>
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-teal-50 to-teal-100 text-base font-semibold text-teal-700">
                {name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{name}</p>
                <p className="truncate text-sm text-slate-500">{student.email}</p>
              </div>
              <div className="flex gap-1.5">
                {phone && <a href={`tel:${phone}`} title="Call" className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-teal-300 hover:text-teal-600"><FiPhone size={14} /></a>}
                {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" title="WhatsApp" className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-emerald-300 hover:text-emerald-600"><FaWhatsapp size={15} /></a>}
                {student.email && <a href={`mailto:${student.email}`} title="Email" className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-teal-300 hover:text-teal-600"><FiMail size={14} /></a>}
              </div>
            </div>
            <Rows rows={[
              { label: 'Phone', value: phone, copy: true },
              { label: 'Email', value: student.email, copy: true },
              { label: 'Location', value: g.location },
              { label: 'Profession', value: g.profession },
            ]} />
            {student._id && (
              <Link href={`/dashboard/admin/user/${student._id}`} className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700">
                Open student account <FiExternalLink size={11} />
              </Link>
            )}
          </Section>

          <Section title="Course" Icon={FiBookOpen}>
            <Rows rows={[
              { label: 'Course', value: o.courseId?.title },
              { label: 'Batch', value: o.batchId?.name || (state === 'confirmed' ? 'Not assigned yet' : '') },
              { label: 'Price before coupon', value: g.coupon && g.priceBefore ? taka(g.priceBefore) : '' },
              { label: 'Coupon', value: g.coupon ? `${g.coupon} · −${taka(g.couponDiscount)}` : '' },
              { label: 'Charged', value: taka(total) },
              { label: 'Listed price', value: o.courseId?.fee && String(o.courseId.fee).replace(/\D/g, '') !== String(total) ? taka(String(o.courseId.fee).replace(/\D/g, '')) : '' },
            ]} />
          </Section>

          <Section title="Payment" Icon={FiCreditCard}>
            <Rows rows={[
              { label: 'Method', value: online ? 'SSLCommerz (online)' : methodLabel(p) },
              { label: 'Paid with', value: channelOf(g.cardType) },
              { label: 'Came through', value: g.source === 'admission' ? 'Admission form (paid by hand)' : '' },
              { label: 'They say they sent', value: g.claimedAmount ? taka(g.claimedAmount) : '' },
              { label: 'Sent from number', value: g.sentFrom, copy: true },
              { label: 'Their note', value: g.note },
              { label: 'Card / wallet issuer', value: online && g.cardIssuer && !channelOf(g.cardType).toLowerCase().includes(String(g.cardIssuer).toLowerCase()) ? g.cardIssuer : '' },
              { label: online ? 'Validation ID' : 'Transaction ID', value: online ? (p.status === 'paid' ? g.valId || p.transactionId : '') : p.transactionId, mono: true, copy: true },
              { label: 'SSLCommerz order ID', value: g.tranId, mono: true, copy: true },
              { label: 'Bank transaction ID', value: g.bankTranId, mono: true, copy: true },
              { label: 'Money received', value: p.paidAt && p.status === 'paid' ? dateTimeText(p.paidAt) : '' },
              { label: 'Gateway time', value: g.tranDate && !Number.isNaN(Date.parse(g.tranDate)) ? dateTimeText(g.tranDate) : g.tranDate },
              { label: 'Gateway fee', value: fee !== null && fee > 0 ? taka(fee) : '' },
              { label: 'Settled to account', value: fee !== null ? taka(g.storeAmount) : '' },
            ]} />
            {g.demo && <p className="mt-2 text-[11px] text-slate-400">Demo order on this computer, not a real payment.</p>}
          </Section>

          {installments.length > 0 && (
            <Section title="Instalments" Icon={FiCreditCard}>
              <div className="overflow-hidden rounded-lg border border-slate-200/70">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                    <tr><th className="px-3 py-2 font-semibold">#</th><th className="px-3 py-2 font-semibold">Amount</th><th className="px-3 py-2 font-semibold">Due</th><th className="px-3 py-2 text-right font-semibold">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {installments.map((i, n) => (
                      <tr key={i._id}>
                        <td className="px-3 py-2 text-slate-500">{i.installmentNumber || n + 1}</td>
                        <td className="px-3 py-2 font-medium tabular-nums text-slate-800">{taka(i.amount)}</td>
                        <td className="px-3 py-2 text-slate-600">{i.dueDate ? dateText(i.dueDate) : '—'}</td>
                        <td className="px-3 py-2 text-right">
                          <span className={`text-xs font-medium capitalize ${i.status === 'paid' ? 'text-emerald-600' : i.status === 'overdue' ? 'text-rose-600' : 'text-amber-600'}`}>{i.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          <Section title="Timeline" Icon={FiCheckCircle}>
            <ol className="relative">
              {timeline.map((t, n) => (
                <li key={n} className="relative flex gap-3 pb-5 last:pb-0">
                  {n < timeline.length - 1 && <span className="absolute left-[13px] top-7 h-[calc(100%-20px)] w-px bg-slate-200" aria-hidden="true" />}
                  <span className={`relative z-[1] flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${TONE[t.tone]}`}>
                    <t.Icon size={13} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm font-medium text-slate-800">{t.title}</p>
                    {t.text && <p className="text-xs text-slate-500">{t.text}</p>}
                    <p className="mt-0.5 text-[11px] text-slate-400">{dateTimeText(t.at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        {/* Actions */}
        {actions ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-white px-6 py-4">{actions}</div>
        ) : state !== 'deleted' && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-white px-6 py-4">
            {state === 'confirmed' && enrollmentHref && (
              <Link href={enrollmentHref} className="inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-medium text-teal-700 transition hover:bg-teal-100">
                View in Enrollments <FiArrowRight size={14} />
              </Link>
            )}
            {state === 'pending' && (
              <button type="button" disabled={busy} onClick={onConfirm} className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60">
                <FiCheckCircle size={15} /> Confirm payment &amp; order
              </button>
            )}
            {state !== 'cancelled' && (
              <button type="button" disabled={busy} onClick={onCancel} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60">
                Cancel order
              </button>
            )}
            <button type="button" disabled={busy} onClick={onDelete} className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-60" title="Delete this order for good">
              <FiTrash2 size={14} /> Delete
            </button>
          </div>
        )}
        </>
        )}
      </div>

      <style>{`
        @keyframes stSlide { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes stFade { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
}
