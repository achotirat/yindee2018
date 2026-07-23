'use client';

import { useRef, useState } from 'react';

const MAX_EDGE = 512;

async function fileToDataUri(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return canvas.toDataURL('image/png');
}

export function LogoUploader({ value, onChange }: { value: string | null; onChange: (dataUri: string | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('ไฟล์ต้องเป็นรูปภาพ (PNG หรือ JPG)');
      return;
    }
    try {
      onChange(await fileToDataUri(file));
      setError('');
    } catch {
      setError('อ่านไฟล์รูปไม่สำเร็จ กรุณาลองรูปอื่น');
    }
  }

  return (
    <div className="space-y-2">
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} aria-label="อัปโหลดไฟล์โลโก้" />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium"
        >
          {value ? 'เปลี่ยนโลโก้' : 'อัปโหลดโลโก้'}
        </button>
        {value && (
          <button type="button" onClick={() => onChange(null)} className="text-sm text-neutral-500 underline">
            ลบโลโก้
          </button>
        )}
      </div>
      <p className="text-xs text-neutral-500">แนะนำไฟล์ PNG พื้นหลังโปร่งใสเพื่อผลลัพธ์ที่สวยที่สุด</p>
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
