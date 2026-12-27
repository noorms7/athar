'use client';
import Resource from '@/components/Resource';

export default function Members() {
  return <Resource endpoint="members" title="الأعضاء المسجّلون"
    cols={[
      { key: 'name', label: 'الاسم' },
      { key: 'email', label: 'الإيميل', render: (r) => <a href={'mailto:' + r.email}>{r.email}</a> },
      { key: 'createdAt', label: 'تاريخ التسجيل', render: (r) => new Date(r.createdAt).toLocaleDateString('ar') },
    ]} />;
}
