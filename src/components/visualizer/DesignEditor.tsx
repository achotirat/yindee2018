'use client';

import { useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BottleScene } from './BottleScene';
import { DesignControls } from './DesignControls';
import { useDesignState } from './useDesignState';
import { BOTTLE_LABELS, formatDesignSummary } from './design-state';
import { exportDesignImage } from './exportScene';
import { saveDesignHandoff } from './design-handoff';

export function DesignEditor() {
  const sp = useSearchParams();
  const router = useRouter();
  const { design, update } = useDesignState(sp.get('bottle'));
  const previewRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  async function onInquire() {
    setBusy(true);
    const product = BOTTLE_LABELS[design.bottle];
    let image: string | null = null;
    try {
      const svg = previewRef.current?.querySelector('svg');
      if (svg) image = await exportDesignImage(svg);
    } catch {
      image = null; // summary-only fallback — the inquiry must never dead-end
    }
    saveDesignHandoff(window.sessionStorage, {
      summary: formatDesignSummary(design),
      image: image ?? '',
      product,
    });
    router.push(`/contact?design=1&product=${encodeURIComponent(product)}`);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div ref={previewRef} className="mx-auto w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-200">
        <BottleScene design={design} idPrefix="editor" />
      </div>
      <div className="space-y-8">
        <DesignControls design={design} update={update} />
        <button
          type="button"
          onClick={onInquire}
          disabled={busy}
          className="w-full rounded-lg bg-neutral-900 px-6 py-4 font-medium text-white disabled:opacity-50 sm:w-auto"
        >
          {busy ? 'กำลังสร้างภาพ…' : 'สอบถามพร้อมแบบดีไซน์นี้'}
        </button>
      </div>
    </div>
  );
}
