'use client';
import Resource from '@/components/Resource';

export default function Subscribers() {
  return <Resource endpoint="subscribers" title="مشتركو النشرة البريدية"
    toolbar={<a className="btn sec" href="/api/admin/subscribers/export">تنزيل CSV</a>}
    cols={[{ key: 'email', label: 'الإيميل' }, { key: 'createdAt', label: 'تاريخ الاشتراك', render: (r) => new Date(r.createdAt).toLocaleDateString('ar') }]} />;
}
