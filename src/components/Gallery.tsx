'use client';

import { useState } from 'react';
import Image from 'next/image';

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-3">
      <Image src={images[active]} alt={alt} width={800} height={800} priority className="aspect-square w-full rounded-xl border border-neutral-200 object-cover" />
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((src, i) => (
            <button key={src} onClick={() => setActive(i)} aria-label={`รูปที่ ${i + 1}`} className={`overflow-hidden rounded-lg border-2 ${i === active ? 'border-neutral-900' : 'border-transparent'}`}>
              <Image src={src} alt="" width={80} height={80} className="aspect-square object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
