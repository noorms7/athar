'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function Dashboard() {
  const [s, setS] = useState<any>(null);
  useEffect(() => { api('/admin/stats').then(setS); }, []);
  if (!s) return <p>جارٍ التحميل…</p>;
  const items: [string, number, string][] = [
    ['الكتب', s.books, '/admin/books'], ['كتب معارة', s.loaned, '/admin/books'], ['طلبات بانتظار الرد', s.pendingRequests, '/admin/requests'],
    ['رسائل غير مقروءة', s.unreadMessages, '/admin/messages'], ['مشتركو النشرة', s.subscribers, '/admin/subscribers'],
  ];
  return (<><h2>لوحة التحكم</h2><div className="cards">{items.map(([l, n, h]) => <Link key={l} href={h} className="stat"><b>{n}</b>{l}</Link>)}</div></>);
}
