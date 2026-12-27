'use client';
import Resource from '@/components/Resource';
import { api } from '@/lib/api';

export default function Messages() {
  return <Resource endpoint="messages" title="الرسائل"
    cols={[
      { key: 'name', label: 'الاسم', render: (r) => <b style={{ fontWeight: r.read ? 400 : 700 }}>{r.name}</b> },
      { key: 'email', label: 'الإيميل', render: (r) => <a href={'mailto:' + r.email}>{r.email}</a> },
      { key: 'message', label: 'الرسالة', render: (r) => <span style={{ whiteSpace: 'pre-wrap' }}>{r.message}</span> },
      { key: 'createdAt', label: 'التاريخ', render: (r) => new Date(r.createdAt).toLocaleDateString('ar') },
      { key: 'read', label: 'مقروءة', render: (r, reload) => <input type="checkbox" checked={r.read} onChange={(e) => api('/admin/messages/' + r.id, { method: 'PUT', body: JSON.stringify({ read: e.target.checked }) }).then(reload)} /> },
    ]} />;
}
