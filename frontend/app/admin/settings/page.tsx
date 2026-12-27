'use client';
import { FormEvent, useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function Settings() {
  const [s, setS] = useState<any>(null); const [books, setBooks] = useState<any[]>([]); const [msg, setMsg] = useState('');
  useEffect(() => { api('/admin/settings').then(setS); api('/admin/books').then(setBooks); }, []);
  if (!s) return <p>جارٍ التحميل…</p>;
  const set = (k: string, v: string) => setS({ ...s, [k]: v });
  async function save(e: FormEvent) {
    e.preventDefault(); setMsg('');
    try { await api('/admin/settings', { method: 'PUT', body: JSON.stringify(s) }); setMsg('تم الحفظ ✓'); } catch (x: any) { setMsg(x.message); }
  }
  return (
    <>
      <h2>إعدادات الموقع</h2>
      <form onSubmit={save} style={{ display: 'grid', gap: 14, maxWidth: 520 }}>
        <label>العنوان<input value={s.address || ''} onChange={(e) => set('address', e.target.value)} /></label>
        <label>ساعات العمل<input value={s.hours || ''} onChange={(e) => set('hours', e.target.value)} /></label>
        <label>رقم الهاتف<input value={s.phone || ''} onChange={(e) => set('phone', e.target.value)} dir="ltr" /></label>
        <label>اختيار الشهر
          <select value={s.monthBookId || ''} onChange={(e) => set('monthBookId', e.target.value)}>
            <option value="">—</option>{books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
          </select></label>
        <div className="bar"><button className="btn">حفظ</button><span className="ok-msg">{msg}</span></div>
      </form>
    </>
  );
}
