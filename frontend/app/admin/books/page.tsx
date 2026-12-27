'use client';
import Resource from '@/components/Resource';
import { api } from '@/lib/api';

const LANG: Record<string, string> = { ar: 'العربية', en: 'English', fr: 'Français' };
export default function Books() {
  return <Resource endpoint="books" title="الكتب" empty={{ lang: 'ar', genre: 'رواية', status: 'AVAILABLE', position: 0 }}
    cols={[
      { key: 'coverUrl', label: 'الغلاف', render: (r) => (r.coverUrl ? <img src={r.coverUrl} alt="" /> : '—') },
      { key: 'title', label: 'العنوان' }, { key: 'author', label: 'المؤلف' }, { key: 'year', label: 'السنة' },
      { key: 'lang', label: 'اللغة', render: (r) => LANG[r.lang] },
      { key: 'status', label: 'الحالة', render: (r, reload) => (
        <button className={'badge ' + (r.status === 'AVAILABLE' ? 'ok' : 'no')} style={{ border: 0, cursor: 'pointer' }} title="اضغطي للتبديل"
          onClick={() => api('/admin/books/' + r.id, { method: 'PUT', body: JSON.stringify({ status: r.status === 'AVAILABLE' ? 'LOANED' : 'AVAILABLE' }) }).then(reload)}>
          {r.status === 'AVAILABLE' ? 'متوفر' : 'معار'}</button>) },
    ]}
    fields={[
      { key: 'title', label: 'العنوان' }, { key: 'author', label: 'المؤلف' }, { key: 'year', label: 'السنة' }, { key: 'genre', label: 'النوع (رواية، سيرة…)' },
      { key: 'lang', label: 'اللغة', type: 'select', options: [['ar', 'العربية'], ['en', 'English'], ['fr', 'Français']] },
      { key: 'synopsis', label: 'الملخص', type: 'textarea' },
      { key: 'status', label: 'الحالة', type: 'select', options: [['AVAILABLE', 'متوفر'], ['LOANED', 'معار']] },
      { key: 'position', label: 'الترتيب على الرف (رقم)', type: 'number' },
      { key: 'cover', label: 'صورة الغلاف (JPG/PNG/WEBP، حتى 5MB)', type: 'cover' },
    ]} />;
}
