'use client';
import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV: [string, string][] = [
  ['/admin', 'الرئيسية'], ['/admin/books', 'الكتب'], ['/admin/requests', 'طلبات الاستعارة'], ['/admin/messages', 'الرسائل'],
  ['/admin/members', 'الأعضاء'], ['/admin/subscribers', 'المشتركون'], ['/admin/events', 'الفعاليات'], ['/admin/posts', 'المدونة'],
  ['/admin/collections', 'القوائم'], ['/admin/settings', 'الإعدادات'],
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [me, setMe] = useState<string | null>(null);
  useEffect(() => {
    // one login for everyone lives on the public site (حسابي); only an admin session may open the dashboard
    fetch('/api/members/me', { credentials: 'include' }).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => (d.role === 'admin' ? setMe(d.email) : Promise.reject())).catch(() => { location.href = '/?login=1'; });
  }, []);
  if (!me) return <p className="ad-load">جارٍ التحميل…</p>;
  const logout = () => fetch('/api/members/logout', { method: 'POST', credentials: 'include' }).then(() => { location.href = '/'; });
  return (
    <div className="ad">
      <aside>
        <h1>أثر</h1>
        {NAV.map(([href, label]) => <Link key={href} href={href} className={path === href ? 'on' : ''}>{label}</Link>)}
        <span className="sp" />
        <a href="/" target="_blank">عرض الموقع ↗</a>
        <small style={{ padding: '0 12px', opacity: .6 }}>{me}</small>
        <button onClick={logout}>تسجيل الخروج</button>
      </aside>
      <main>
        <div className="topbar">
          <span>{me}</span>
          <a href="/" target="_blank">عرض الموقع ↗</a>
          <button className="btn sec sm" onClick={logout}>تسجيل الخروج</button>
        </div>
        {children}
      </main>
    </div>
  );
}
