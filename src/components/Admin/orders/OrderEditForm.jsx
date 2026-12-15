'use client';

import { useState } from 'react';
import { FiAlertCircle, FiBookOpen, FiCreditCard, FiLoader, FiUser } from 'react-icons/fi';
import { paidOf, taka } from './orderUtils';

const field = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/10';

const Label = ({ text, hint, children }) => (
  <label className="block">
    <span className="mb-1 block text-xs font-medium text-slate-600">{text}</span>
    {children}
    {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
  </label>
);

const Group = ({ title, Icon, children }) => (
  <section className="px-6 py-5">
    <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
      <Icon size={13} aria-hidden="true" /> {title}
    </h3>
    <div className="space-y-3">{children}</div>
  </section>
);

const ORDER_CHOICES = [
  { value: 'pending', label: 'Pending' },
  { value: 'active', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
];

/**
 * Every detail an admin can change after an order is placed: the buyer's name, email and phone
 * (their account), and the order's money, statuses and location. Only what changed is sent.
 * onSave(changes) resolves to true once saved.
 */
export default function OrderEditForm({ order, installments = [], busy, onSave, onCancel }) {
  const o = order;
  const p = o.payment || {};
  const s = o.studentId || {};
  const status = ['active', 'completed'].includes(o.status) ? o.status : ['cancelled', 'expired'].includes(o.status) ? 'cancelled' : 'pending';
  const initial = {
    firstName: s.firstName || '',
    lastName: s.lastName || '',
    email: s.email || '',
    phoneNumber: s.phoneNumber || '',
    location: p.gatewayData?.location || '',
    amount: String(p.amount ?? 0),
    paid: String(paidOf(o)),
    paymentStatus: p.status || 'pending',
    method: p.method || 'manual',
    transactionId: p.transactionId || '',
    status,
  };
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const hasPlan = installments.length > 0;

  // Keep the paid amount in step with the obvious cases, so a status change does not need two edits
  const setPaymentStatus = (e) => {
    const next = e.target.value;
    setForm((f) => {
      let paid = f.paid;
      if (next === 'paid' && Number(f.paid) === 0) paid = f.amount;
      if (['failed', 'refunded'].includes(next)) paid = '0';
      return { ...f, paymentStatus: next, paid };
    });
  };
  const setAmount = (e) => {
    const next = e.target.value;
    setForm((f) => ({ ...f, amount: next, paid: f.paid === f.amount ? next : f.paid }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const amount = Number(form.amount);
    const paid = Number(form.paid);
    if (!form.firstName.trim()) return setError('First name cannot be empty.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError('That email address does not look right.');
    if (!Number.isFinite(amount) || amount < 0) return setError('Total amount must be 0 or more.');
    if (!hasPlan && (!Number.isFinite(paid) || paid < 0)) return setError('Paid amount must be 0 or more.');
    if (!hasPlan && paid > amount) return setError('Paid amount cannot be more than the total.');

    const changes = {};
    for (const key of ['firstName', 'lastName', 'email', 'phoneNumber', 'location', 'paymentStatus', 'method', 'transactionId', 'status']) {
      if (form[key].trim() !== initial[key].trim()) changes[key] = form[key].trim();
    }
    if (amount !== Number(initial.amount)) changes.amount = amount;
    if (!hasPlan) {
      // Store a paid amount only when it says something the payment status does not: the whole price
      // once paid, and nothing while unpaid, need no number of their own
      const plain = form.paymentStatus === 'paid' ? paid === amount : paid === 0;
      const next = plain ? null : paid;
      if (next !== (typeof p.paidAmount === 'number' ? p.paidAmount : null)) changes.paidAmount = next;
    }
    if (!Object.keys(changes).length) return onCancel();
    const ok = await onSave(changes);
    if (ok !== true) setError(typeof ok === 'string' ? ok : 'Could not save the changes.');
  };

  const due = Math.max(Number(form.amount) - Number(form.paid), 0);

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
        <Group title="Customer" Icon={FiUser}>
          <div className="grid grid-cols-2 gap-3">
            <Label text="First name"><input value={form.firstName} onChange={set('firstName')} className={field} required /></Label>
            <Label text="Last name"><input value={form.lastName} onChange={set('lastName')} className={field} /></Label>
          </div>
          <Label text="Email"><input type="email" value={form.email} onChange={set('email')} className={field} required /></Label>
          <Label text="Phone" hint="They can sign in with this number too."><input type="tel" value={form.phoneNumber} onChange={set('phoneNumber')} placeholder="01XXXXXXXXX" className={field} /></Label>
          <Label text="Location"><input value={form.location} onChange={set('location')} placeholder="District or area" className={field} /></Label>
        </Group>

        <Group title="Payment" Icon={FiCreditCard}>
          <div className="grid grid-cols-2 gap-3">
            <Label text="Total amount (৳)"><input type="number" min="0" inputMode="numeric" value={form.amount} onChange={setAmount} className={`${field} tabular-nums`} /></Label>
            <Label text="Paid amount (৳)" hint={hasPlan ? 'Comes from the instalments below.' : due > 0 ? `${taka(due)} still due` : 'Fully paid'}>
              <div className="relative">
                <input type="number" min="0" inputMode="numeric" value={hasPlan ? paidOf(o, installments) : form.paid} onChange={set('paid')} disabled={hasPlan} className={`${field} pr-14 tabular-nums disabled:bg-slate-50 disabled:text-slate-500`} />
                {!hasPlan && Number(form.paid) !== Number(form.amount) && (
                  <button type="button" onClick={() => setForm((f) => ({ ...f, paid: f.amount }))} className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[11px] font-medium text-teal-700 hover:bg-teal-50">
                    Full
                  </button>
                )}
              </div>
            </Label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Label text="Payment status">
              <select value={form.paymentStatus} onChange={setPaymentStatus} className={field}>
                <option value="pending">Pending (to verify)</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </Label>
            <Label text="Paid by">
              <select value={form.method} onChange={set('method')} className={field}>
                <option value="manual">Send Money</option>
                <option value="bkash">bKash</option>
                <option value="sslcommerz">SSLCommerz (online)</option>
                <option value="free">Free</option>
              </select>
            </Label>
          </div>
          <Label text="Transaction ID"><input value={form.transactionId} onChange={set('transactionId')} placeholder="e.g. 8N7A6XK2Q1" className={`${field} font-mono`} /></Label>
        </Group>

        <Group title="Order" Icon={FiBookOpen}>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1" role="radiogroup" aria-label="Order status">
            {ORDER_CHOICES.map((c) => {
              const on = c.value === 'active' ? ['active', 'completed'].includes(form.status) : form.status === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setForm((f) => ({ ...f, status: c.value === 'active' && f.status === 'completed' ? 'completed' : c.value }))}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition ${on ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          {form.status !== initial.status && (
            <p className="text-xs text-slate-500">
              {form.status === 'active' ? 'The course opens for the student and the order moves to Enrollments.' : form.status === 'cancelled' ? 'The student loses access to the course.' : 'The order goes back to waiting. The student loses access until it is confirmed again.'}
            </p>
          )}
        </Group>
      </div>

      <div className="border-t border-slate-100 bg-white px-6 py-4">
        {error && (
          <p className="mb-3 flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700" role="alert">
            <FiAlertCircle size={14} className="mt-px shrink-0" /> {error}
          </p>
        )}
        <div className="flex items-center gap-2">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60">
            {busy && <FiLoader size={14} className="animate-spin" />} Save changes
          </button>
          <button type="button" onClick={onCancel} disabled={busy} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60">
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
