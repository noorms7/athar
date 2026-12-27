'use client';
import Resource from '@/components/Resource';
import { api } from '@/lib/api';

const ST: [string, string][] = [['PENDING', 'بانتظار الرد'], ['APPROVED', 'تمت الموافقة'], ['REJECTED', 'مرفوض'], ['RETURNED', 'تم الإرجاع']];
export default function Requests() {
  return <Resource endpoint="borrow-requests" title="طلبات الاستعارة"
    cols={[
      { key: 'book', label: 'الكتاب', render: (r) => r.book?.title }, { key: 'name', label: 'الاسم' },
      { key: 'email', label: 'الإيميل', render: (r) => <a href={'mailto:' + r.email}>{r.email}</a> },
      { key: 'createdAt', label: 'التاريخ', render: (r) => new Date(r.createdAt).toLocaleDateString('ar') },
      { key: 'status', label: 'الحالة', render: (r, reload) => (
        <select value={r.status} onChange={(e) => api('/admin/borrow-requests/' + r.id, { method: 'PUT', body: JSON.stringify({ status: e.target.value }) }).then(reload)}>
          {ST.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>) },
    ]} />;
}
