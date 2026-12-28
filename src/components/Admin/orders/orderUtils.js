import {
  FiAward, FiCheck, FiCheckCircle, FiCircle, FiClock, FiPauseCircle, FiPieChart, FiPlayCircle, FiRotateCcw, FiSlash, FiTrash2, FiXCircle,
} from 'react-icons/fi';

export const taka = (n) => `৳${Math.round(n || 0).toLocaleString('en-IN')}`;

export const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

// Calls the API as the signed-in admin; gives back the reply, or throws with the server's message
export const request = async (path, method = 'GET', body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) throw new Error(data.message || 'Something went wrong');
  return data;
};

// Each order has two separate answers: is the money in (payment), and is the seat confirmed (order).
// An SSLCommerz payment confirms both at once; a Send Money order waits for an admin to check it.
export const PAYMENT = {
  paid: { label: 'Paid', Icon: FiCheckCircle, cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  partial: { label: 'Partly paid', Icon: FiPieChart, cls: 'bg-sky-50 text-sky-700 ring-sky-600/20' },
  verify: { label: 'To verify', Icon: FiClock, cls: 'bg-amber-50 text-amber-700 ring-amber-600/25' },
  unpaid: { label: 'Unpaid', Icon: FiCircle, cls: 'bg-slate-50 text-slate-600 ring-slate-500/20' },
  failed: { label: 'Failed', Icon: FiXCircle, cls: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
  refunded: { label: 'Refunded', Icon: FiRotateCcw, cls: 'bg-violet-50 text-violet-700 ring-violet-600/20' },
};

export const ORDER = {
  confirmed: { label: 'Confirmed', Icon: FiCheck, cls: 'bg-teal-50 text-teal-700 ring-teal-600/20' },
  pending: { label: 'Pending', Icon: FiClock, cls: 'bg-amber-50 text-amber-700 ring-amber-600/25' },
  cancelled: { label: 'Cancelled', Icon: FiSlash, cls: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
  deleted: { label: 'Deleted', Icon: FiTrash2, cls: 'bg-rose-50 text-rose-600 ring-rose-600/20' },
};

// Where a confirmed student is with the course
export const STUDENT = {
  active: { label: 'Learning', Icon: FiPlayCircle, cls: 'bg-teal-50 text-teal-700 ring-teal-600/20' },
  completed: { label: 'Completed', Icon: FiAward, cls: 'bg-sky-50 text-sky-700 ring-sky-600/20' },
  dropout: { label: 'Dropped out', Icon: FiXCircle, cls: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
  inactive: { label: 'Inactive', Icon: FiPauseCircle, cls: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
};

// Order numbers count up from the first order ever placed, so a number never changes
export const numberOrders = (orders) => {
  const byAge = [...orders].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return new Map(byAge.map((o, i) => [o._id, `#${1001 + i}`]));
};

export const orderState = (o) => {
  if (o.isDeleted || o.status === 'deleted') return 'deleted';
  if (['active', 'completed'].includes(o.status)) return 'confirmed';
  if (['cancelled', 'expired'].includes(o.status)) return 'cancelled';
  return 'pending';
};

// Paid so far: the paid instalments for an instalment plan, else what an admin recorded as received,
// else the whole price once paid
export const paidOf = (o, inst = []) => {
  if (inst.length) return inst.filter((i) => i.status === 'paid').reduce((s, i) => s + (i.amount || 0), 0);
  const p = o.payment || {};
  if (p.status === 'refunded') return 0;
  if (typeof p.paidAmount === 'number') return p.paidAmount;
  return p.status === 'paid' ? p.amount || 0 : 0;
};

export const paymentState = (o, inst = []) => {
  const p = o.payment || {};
  if (p.status === 'refunded') return 'refunded';
  if (inst.length) {
    const paid = inst.filter((i) => i.status === 'paid').length;
    if (paid === inst.length) return 'paid';
    if (paid > 0) return 'partial';
  }
  if (typeof p.paidAmount === 'number' && p.paidAmount > 0 && p.paidAmount < (p.amount || 0)) return 'partial';
  if (p.status === 'paid') return 'paid';
  if (p.status === 'failed') return 'failed';
  // Money sent by hand waits for an admin to check the transaction ID; an online order simply is not paid yet
  return ['manual', 'bkash'].includes(p.method) ? 'verify' : 'unpaid';
};

// SSLCommerz names the channel like "BKASH-BKash" or "VISA-Dutch Bangla"
const CARDS = { VISA: 'Visa', MASTER: 'Mastercard', AMEX: 'Amex', UNIONPAY: 'UnionPay' };
export const channelOf = (cardType) => {
  if (!cardType) return '';
  const [code, ...rest] = String(cardType).split('-');
  const name = rest.join('-').trim();
  if (CARDS[code]) return `${CARDS[code]}${name ? ` (${name})` : ''}`;
  return (name || code).replace(/^bkash$/i, 'bKash').replace(/^nagad$/i, 'Nagad').replace(/^rocket$/i, 'Rocket');
};

export const methodLabel = (p = {}) => {
  if (p.method === 'sslcommerz') {
    const via = channelOf(p.gatewayData?.cardType);
    return via ? `${via} · SSLCommerz` : 'SSLCommerz';
  }
  // The hidden admission form: paid the office by hand, and said how
  if (p.method === 'manual' && p.gatewayData?.paidVia) return `${p.gatewayData.paidVia} (paid by hand)`;
  return { bkash: 'bKash', manual: 'Send Money', free: 'Free' }[p.method] || p.method || '—';
};

export const fullName = (s = {}) => [s.firstName || s.name, s.lastName].filter(Boolean).join(' ') || 'Student';

export const dateText = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const timeText = (d) => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
export const dateTimeText = (d) => `${dateText(d)}, ${timeText(d)}`;

export const Pill = ({ state, small }) => (
  <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 font-medium ring-1 ring-inset ${small ? 'text-[11px]' : 'text-xs'} ${state.cls}`}>
    <state.Icon size={small ? 10 : 11} aria-hidden="true" /> {state.label}
  </span>
);
