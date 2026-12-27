export async function api(path: string, opts: RequestInit = {}) {
  const isForm = opts.body instanceof FormData;
  const r = await fetch('/api' + path, { credentials: 'include', ...opts, headers: isForm ? opts.headers : { 'Content-Type': 'application/json', ...opts.headers } });
  if (r.status === 401) { location.href = '/?login=1'; throw new Error('انتهت الجلسة'); }
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new Error(Array.isArray(j.message) ? j.message.join('، ') : j.message || 'حدث خطأ');
  }
  return r.json().catch(() => null);
}

/** Reads an image file: average colour (used for the spine) and shape (cover fit mode). */
export function analyzeImage(file: File): Promise<{ bg: string; fit: 'slice' | 'meet' }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 1;
      const x = c.getContext('2d')!; x.drawImage(img, 0, 0, 1, 1);
      const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
      const a = img.width / img.height;
      resolve({ bg: '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join(''), fit: a >= 0.6 && a <= 0.76 ? 'slice' : 'meet' });
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => resolve({ bg: '#888888', fit: 'slice' });
    img.src = URL.createObjectURL(file);
  });
}
