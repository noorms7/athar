'use client';
import Resource from '@/components/Resource';

export default function Posts() {
  return <Resource endpoint="posts" title="المدونة" empty={{ published: true }}
    cols={[{ key: 'title', label: 'العنوان' }, { key: 'createdAt', label: 'التاريخ', render: (r) => new Date(r.createdAt).toLocaleDateString('ar') }, { key: 'published', label: 'منشورة', render: (r) => (r.published ? 'نعم' : 'لا') }]}
    fields={[{ key: 'title', label: 'العنوان' }, { key: 'excerpt', label: 'مقتطف قصير', type: 'textarea' }, { key: 'body', label: 'النص الكامل', type: 'textarea' }, { key: 'published', label: 'منشورة على الموقع', type: 'checkbox' }]} />;
}
