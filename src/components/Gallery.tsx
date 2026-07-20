'use client';

import { useState } from 'react';
import Image from 'next/image';

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-2.5 lg:gap-3">
      <div className="aspect-square overflow-hidden rounded-[14px] bg-surface-blue lg:rounded-[18px]">
        <Image
          src={images[active]}
          alt={alt}
          width={800}
          height={800}
          priority
          className="h-full w-full object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 lg:gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              aria-label={`รูปที่ ${i + 1}`}
              className={`shrink-0 overflow-hidden rounded-[9px] bg-surface-blue lg:rounded-[11px] ${
                i === active
                  ? 'border-2 border-primary'
                  : 'border border-ink/12'
              }`}
            >
              <Image
                src={src}
                alt=""
                width={88}
                height={88}
                className="h-16 w-16 object-cover lg:h-[84px] lg:w-[84px]"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
