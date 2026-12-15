'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiAward, FiBell, FiCalendar, FiCheck, FiCheckCircle, FiClipboard, FiClock, FiCreditCard, FiFileText, FiSmile, FiTrash2, FiVolume2 } from 'react-icons/fi';
import { API, TZ } from '@/components/User/student';
import { Card, Empty, ErrorNote, PageTitle, Skeleton } from '@/components/User/ui';

const KINDS = {
  payment: { Icon: FiCreditCard, tint: 'bg-emerald-50 text-emerald-600' },
  enrollment: { Icon: FiSmile, tint: 'bg-teal-50 text-teal-600' },
  class: { Icon: FiCalendar, tint: 'bg-sky-50 text-sky-600' },
  exam: { Icon: FiFileText, tint: 'bg-amber-50 text-amber-600' },
  assignment: { Icon: FiClipboard, tint: 'bg-orange-50 text-orange-600' },
  certificate: { Icon: FiAward, tint: 'bg-violet-50 text-violet-600' },
  reminder: { Icon: FiClock, tint: 'bg-rose-50 text-rose-600' },
  system: { Icon: FiVolume2, tint: 'bg-slate-100 text-slate-600' },
};
const PER_PAGE = 30;
const call = (path, method = 'GET') =>
  fetch(`${API}${path}`, { method, headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` } }).then((r) => r.json());

const dayOf = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ });
const ago = (d) => {
  const min = Math.round((Date.now() - new Date(d)) / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  if (min < 24 * 60) return `${Math.round(min / 60)} h ago`;
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: TZ });
};

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [show, setShow] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await call(`/notifications/my?page=${page}&limit=${PER_PAGE}`);
      if (!r.success) throw new Error(r.message);
      setItems(r.data.notifications || []);
      setUnread(r.data.unread || 0);
      setTotal(r.data.total || 0);
    } catch (e) {
      setError(e.message || 'Could not load notifications');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id) => {
    setItems((list) => list.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
    await call(`/notifications/${id}/read`, 'PATCH');
  };
  const markAll = async () => {
    setItems((list) => list.map((n) => ({ ...n, isRead: true })));
    setUnread(0);
    await call('/notifications/read-all', 'PATCH');
  };
  const remove = async (n) => {
    setItems((list) => list.filter((x) => x._id !== n._id));
    setTotal((t) => Math.max(0, t - 1));
    if (!n.isRead) setUnread((u) => Math.max(0, u - 1));
    await call(`/notifications/${n._id}`, 'DELETE');
  };
  const clearAll = async () => {
    if (!window.confirm('Delete all your notifications? This cannot be undone.')) return;
    setItems([]);
    setUnread(0);
    setTotal(0);
    await call('/notifications/clear-all', 'DELETE');
  };

  // Today, Yesterday, then by date
  const groups = useMemo(() => {
    const today = dayOf(new Date());
    const yesterday = dayOf(Date.now() - 86400000);
    const list = show === 'unread' ? items.filter((n) => !n.isRead) : items;
    const out = [];
    for (const n of list) {
      const d = dayOf(n.createdAt);
      const label = d === today ? 'Today' : d === yesterday ? 'Yesterday' : new Date(n.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
      if (!out.length || out[out.length - 1].label !== label) out.push({ label, items: [] });
      out[out.length - 1].items.push(n);
    }
    return out;
  }, [items, show]);

  return (
    <div className="w-full space-y-4">
      <PageTitle title="Notifications" note={loading ? 'Loading…' : unread ? `${unread} unread of ${total}` : 'You are all caught up'}>
        {unread > 0 && (
          <button onClick={markAll} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50">
            <FiCheckCircle size={14} aria-hidden="true" /> Mark all read
          </button>
        )}
        {items.length > 0 && (
          <button onClick={clearAll} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50">
            <FiTrash2 size={14} aria-hidden="true" /> Clear all
          </button>
        )}
      </PageTitle>
      <ErrorNote>{error}</ErrorNote>

      <Card>
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div className="flex rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Show">
            {[['all', 'All', total], ['unread', 'Unread', unread]].map(([key, label, n]) => (
              <button key={key} onClick={() => setShow(key)} aria-pressed={show === key}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${show === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                {label} <span className="ml-1 text-xs text-slate-400">{n}</span>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : groups.length === 0 ? (
          <Empty
            Icon={FiBell}
            title={show === 'unread' ? 'Nothing unread' : 'No notifications yet'}
            text="Class reminders, payment updates and news from your mentor show here."
          />
        ) : (
          groups.map((g) => (
            <div key={g.label}>
              <p className="border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{g.label}</p>
              <ul className="divide-y divide-slate-100">
                {g.items.map((n) => {
                  const kind = KINDS[n.type] || { Icon: FiBell, tint: 'bg-slate-100 text-slate-600' };
                  const open = () => {
                    if (!n.isRead) markRead(n._id);
                    if (n.link) window.location.href = n.link;
                  };
                  return (
                    <li key={n._id} className={`group relative flex items-start gap-3 px-4 py-3.5 transition hover:bg-slate-50/70 ${n.isRead ? '' : 'bg-teal-50/30'}`}>
                      {!n.isRead && <span className="absolute left-0 top-4 h-8 w-[3px] rounded-r-full bg-teal-500" aria-hidden="true" />}
                      <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${kind.tint}`}><kind.Icon size={15} aria-hidden="true" /></span>
                      <button onClick={open} className="min-w-0 flex-1 text-left">
                        <p className={`text-sm ${n.isRead ? 'text-slate-700' : 'font-semibold text-slate-900'}`}>{n.title}</p>
                        {n.message && <p className="mt-0.5 text-sm text-slate-500">{n.message}</p>}
                        <p className="mt-1 text-xs text-slate-400">{ago(n.createdAt)}{!n.isRead && <span className="sr-only"> · unread</span>}</p>
                      </button>
                      <div className="flex flex-shrink-0 items-center gap-0.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                        {!n.isRead && (
                          <button onClick={() => markRead(n._id)} className="rounded-lg p-2 text-slate-400 hover:bg-teal-50 hover:text-teal-700" title="Mark as read" aria-label="Mark as read"><FiCheck size={14} /></button>
                        )}
                        <button onClick={() => remove(n)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Delete" aria-label="Delete"><FiTrash2 size={14} /></button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}

        {total > PER_PAGE && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40">Previous</button>
            <span className="text-slate-500">Page {page} of {Math.ceil(total / PER_PAGE)}</span>
            <button disabled={page * PER_PAGE >= total} onClick={() => setPage(page + 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40">Next</button>
          </div>
        )}
      </Card>
    </div>
  );
}
