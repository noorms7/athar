'use client';
import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { analyzeImage, api } from '@/lib/api';

export type Field = { key: string; label: string; type?: 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'books' | 'cover'; options?: [string, string][] };
export type Col = { key: string; label: string; render?: (row: any, reload: () => void) => ReactNode };
type Props = { endpoint: string; title: string; cols: Col[]; fields?: Field[]; empty?: any; canDelete?: boolean; toolbar?: ReactNode };

/** Generic admin table: list + create/edit modal + delete, for any /admin/<endpoint> resource. */
export default function Resource({ endpoint, title, cols, fields = [], empty = {}, canDelete = true, toolbar }: Props) {
  const [rows, setRows] = useState<any[] | null>(null);
  const [books, setBooks] = useState<any[]>([]);
  const [edit, setEdit] = useState<any | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const load = () => api('/admin/' + endpoint).then(setRows).catch((e) => setErr(e.message));
  useEffect(() => { load(); if (fields.some((f) => f.type === 'books')) api('/admin/books').then(setBooks); }, []);

  const set = (k: string, v: any) => setEdit((e: any) => ({ ...e, [k]: v }));
  async function save(ev: FormEvent) {
    ev.preventDefault(); setErr(''); setBusy(true);
    try {
      const body: any = {};
      fields.forEach((f) => { if (f.type !== 'cover') body[f.key] = f.type === 'number' ? Number(edit[f.key] ?? 0) : edit[f.key]; });
      const saved = edit.id
        ? await api(`/admin/${endpoint}/${edit.id}`, { method: 'PUT', body: JSON.stringify(body) })
        : await api(`/admin/${endpoint}`, { method: 'POST', body: JSON.stringify(body) });
      if (file && endpoint === 'books') {
        const a = await analyzeImage(file);
        const fd = new FormData(); fd.append('bg', a.bg); fd.append('fit', a.fit); fd.append('file', file);
        await api(`/admin/books/${saved.id}/cover`, { method: 'POST', body: fd });
      }
      setEdit(null); setFile(null); load();
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }
  async function del(row: any) {
    if (!confirm('هل أنتِ متأكدة من الحذف؟')) return;
    await api(`/admin/${endpoint}/${row.id}`, { method: 'DELETE' }); load();
  }

  return (
    <>
      <h2>{title}</h2>
      <div className="bar">
        {fields.length > 0 && <button className="btn" onClick={() => { setErr(''); setFile(null); setEdit({ ...empty }); }}>+ إضافة</button>}
        {toolbar}
      </div>
      {err && !edit && <p className="err">{err}</p>}
      {!rows ? <p>جارٍ التحميل…</p> : (
        <table>
          <thead><tr>{cols.map((c) => <th key={c.key}>{c.label}</th>)}<th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                {cols.map((c) => <td key={c.key}>{c.render ? c.render(r, load) : String(r[c.key] ?? '')}</td>)}
                <td><div className="row-actions">
                  {fields.length > 0 && <button className="btn sec sm" onClick={() => { setErr(''); setFile(null); setEdit({ ...r }); }}>تعديل</button>}
                  {canDelete && <button className="btn red sm" onClick={() => del(r)}>حذف</button>}
                </div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={cols.length + 1}>لا يوجد شيء بعد.</td></tr>}
          </tbody>
        </table>
      )}
      {edit && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && setEdit(null)}>
          <form onSubmit={save}>
            <h2>{edit.id ? 'تعديل' : 'إضافة'}</h2>
            {fields.map((f) => (
              <label key={f.key}>{f.label}
                {f.type === 'textarea' ? <textarea value={edit[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
                : f.type === 'checkbox' ? <input type="checkbox" checked={!!edit[f.key]} onChange={(e) => set(f.key, e.target.checked)} />
                : f.type === 'select' ? <select value={edit[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)}>{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                : f.type === 'books' ? <select multiple size={8} value={(edit[f.key] || []).map(String)} onChange={(e) => set(f.key, [...e.target.selectedOptions].map((o) => Number(o.value)))}>{books.map((b) => <option key={b.id} value={b.id}>{b.title} — {b.author}</option>)}</select>
                : f.type === 'cover' ? <>{edit.coverUrl && !file && <img src={edit.coverUrl} height={90} alt="" />}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} /></>
                : <input type={f.type === 'number' ? 'number' : 'text'} value={edit[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} required={f.key === 'title' || f.key === 'nameAr'} />}
              </label>
            ))}
            {err && <p className="err">{err}</p>}
            <div className="bar"><button className="btn" disabled={busy}>{busy ? '…' : 'حفظ'}</button><button type="button" className="btn sec" onClick={() => setEdit(null)}>إلغاء</button></div>
          </form>
        </div>
      )}
    </>
  );
}
