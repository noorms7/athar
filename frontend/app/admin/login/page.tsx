'use client';
import { useEffect } from 'react';

/** The separate admin login was removed: everyone signs in from the «حسابي» panel on the public site. */
export default function LoginRedirect() {
  useEffect(() => { location.replace('/?login=1'); }, []);
  return <p style={{ padding: 40 }}>جارٍ التحويل إلى صفحة الدخول…</p>;
}
