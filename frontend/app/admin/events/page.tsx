'use client';
import Resource from '@/components/Resource';

export default function Events() {
  return <Resource endpoint="events" title="الفعاليات ونادي القراءة" empty={{ published: true }}
    cols={[{ key: 'title', label: 'العنوان' }, { key: 'date', label: 'الموعد' }, { key: 'published', label: 'منشورة', render: (r) => (r.published ? 'نعم' : 'لا') }]}
    fields={[{ key: 'title', label: 'العنوان' }, { key: 'date', label: 'الموعد (نص حر، مثال: الخميس 5 آذار، 6 م)' }, { key: 'description', label: 'الوصف', type: 'textarea' }, { key: 'published', label: 'منشورة على الموقع', type: 'checkbox' }]} />;
}
