'use client';
import Resource from '@/components/Resource';

export default function Collections() {
  return <Resource endpoint="collections" title="قوائم القراءة" empty={{ bookIds: [] }}
    cols={[{ key: 'nameAr', label: 'الاسم (عربي)' }, { key: 'nameEn', label: 'English' }, { key: 'nameFr', label: 'Français' }, { key: 'bookIds', label: 'عدد الكتب', render: (r) => r.bookIds.length }]}
    fields={[{ key: 'nameAr', label: 'الاسم بالعربية' }, { key: 'nameEn', label: 'الاسم بالإنجليزية' }, { key: 'nameFr', label: 'الاسم بالفرنسية' }, { key: 'bookIds', label: 'الكتب (اضغطي Ctrl/⌘ لاختيار أكثر من كتاب)', type: 'books' }]} />;
}
