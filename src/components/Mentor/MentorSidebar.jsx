'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiArrowLeft, FiChevronLeft, FiFolder, FiHome, FiLayers, FiLock, FiLogOut, FiMenu, FiUser, FiUsers, FiX } from 'react-icons/fi';
import { call, me, nameOf } from '@/components/Admin/people/people';

const MENU = [
  ['Overview', [
    ['Dashboard', '/dashboard/mentor', FiHome],
    ['My Batches', '/dashboard/mentor/my-batches', FiLayers],
    ['Batch Materials', '/dashboard/mentor/batch-materials', FiFolder],
    ['My Students', '/dashboard/mentor/students', FiUsers],
  ]],
  // Hidden until they are redone: Courses, Student Progress, Attendance, Schedule, Performance, Messages
  ['Account', [
    ['Profile', '/dashboard/mentor/profile', FiUser],
    ['Change Password', '/dashboard/mentor/password', FiLock],
  ]],
];

// The same look and sizes as the admin sidebar
export default function MentorSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mentor, setMentor] = useState({ name: '', image: '', designation: '' });
  const pathname = usePathname();
  const isActive = (href) => pathname === href || (href !== '/dashboard/mentor' && pathname.startsWith(`${href}/`));

  useEffect(() => {
    const load = () => call('/mentors/me').then(setMentor, () => setMentor({ name: nameOf(me()), image: '', designation: 'Mentor' }));
    load();
    window.addEventListener('mentor-saved', load);
    return () => window.removeEventListener('mentor-saved', load);
  }, []);

  // The page beside the sidebar reads this to take the freed space when the sidebar is folded
  useEffect(() => {
    document.documentElement.toggleAttribute('data-admin-collapsed', collapsed);
    return () => document.documentElement.removeAttribute('data-admin-collapsed');
  }, [collapsed]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const face = (size) => mentor.image
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={mentor.image} alt="" className={`${size} shrink-0 rounded-full bg-slate-100 object-cover object-top ring-2 ring-white shadow-sm`} />
    : <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-[#0b7f79] font-bold uppercase text-white`}>{(mentor.name || 'M').charAt(0)}</span>;

  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)} aria-label="Toggle menu" className="fixed left-4 top-4 z-[60] flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-lg transition-all hover:bg-slate-50 active:scale-95 lg:hidden">
        {isOpen ? <FiX size={18} /> : <FiMenu size={18} />}
      </button>

      <aside className={`fixed left-0 top-0 z-[50] flex h-screen flex-col border-r border-slate-200/80 bg-white transition-all duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} ${collapsed ? 'w-[72px]' : 'w-[260px]'}`}>
        <div className={`flex h-16 shrink-0 items-center border-b border-slate-100 px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <Link href="/" aria-label="Extrain Skills, home">
            {/* Folded: only the "e" of the logo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/images/brand/extrain-skills-logo-v6.svg${collapsed ? '#svgView(viewBox(0,0,168,180))' : ''}`}
              alt="Extrain Skills"
              className={collapsed ? 'h-[42px] w-[39px] max-w-none [clip-path:polygon(0_0,100%_0,100%_75%,86%_100%,0_100%)]' : 'h-11 w-auto'}
            />
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Open the sidebar' : 'Fold the sidebar'}
            className={`hidden h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600 lg:flex ${collapsed ? 'absolute -right-3 top-5 shadow-sm' : ''}`}
          >
            <FiChevronLeft size={12} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="sidebar-scroll flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <Link href="/dashboard/mentor/profile" onClick={() => setIsOpen(false)} title={mentor.name} className={`flex items-center rounded-xl transition ${collapsed ? 'justify-center py-1' : 'gap-3 border border-teal-100 bg-teal-50/60 p-3 hover:border-teal-300'}`}>
            {face(collapsed ? 'h-10 w-10 text-sm' : 'h-12 w-12 text-base')}
            {!collapsed && <span className="min-w-0"><span className="line-clamp-2 text-[16px] font-bold leading-tight text-slate-800">{mentor.name}</span><span className="mt-0.5 block truncate text-[13px] text-teal-700">{mentor.designation}</span></span>}
          </Link>

          {MENU.map(([group, items]) => (
            <div key={group}>
              {collapsed ? <div className="mb-2 border-t border-slate-100" /> : <p className="mb-2 px-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-400">{group}</p>}
              <div className="space-y-0.5">
                {items.map(([title, href, Icon]) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setIsOpen(false)}
                      title={collapsed ? title : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={`group relative flex items-center gap-3 rounded-lg transition-all duration-200 ${collapsed ? 'mx-1 justify-center py-2.5' : 'px-3 py-[9px]'} ${active ? 'bg-teal-50 text-teal-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
                    >
                      {active && <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-teal-500" />}
                      <Icon size={collapsed ? 19 : 18} strokeWidth={active ? 2.5 : 2} className={`shrink-0 transition-colors ${active ? 'text-teal-600' : 'text-slate-400 group-hover:text-slate-600'}`} aria-hidden="true" />
                      {!collapsed && <span className={`text-[17px] ${active ? 'font-semibold' : 'font-medium'}`}>{title}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-0.5 border-t border-slate-100 p-3">
          {[['Back to Website', FiArrowLeft, { href: '/' }], ['Logout', FiLogOut, { onClick: logout }]].map(([title, Icon, props]) => {
            const Tag = props.href ? Link : 'button';
            return (
              <Tag key={title} title={title} {...props} className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[17px] font-medium text-slate-500 transition ${props.href ? 'hover:bg-teal-50 hover:text-teal-700' : 'hover:bg-rose-50 hover:text-rose-600'} ${collapsed ? 'justify-center' : ''}`}>
                <Icon size={17} className="shrink-0" aria-hidden="true" /> {!collapsed && title}
              </Tag>
            );
          })}
        </div>
      </aside>

      {isOpen && <div className="fixed inset-0 z-[45] bg-black/30 backdrop-blur-sm lg:hidden" onClick={() => setIsOpen(false)} />}
      <style jsx global>{`
        .sidebar-scroll::-webkit-scrollbar { width: 3px; }
        .sidebar-scroll::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </>
  );
}
