'use client';

import { BEVERAGE_PRESETS } from './beverage-presets';
import { SCENES } from './scenes';
import { TEXT_STYLES } from './text-styles';
import { BOTTLE_LABELS, type BottleSlug, type DesignState } from './design-state';
import { LogoUploader } from './LogoUploader';
import type { UpdateDesign } from './useDesignState';

const inputCls = 'w-full rounded-lg border border-neutral-300 px-3 py-2';

export function DesignControls({ design, update }: { design: DesignState; update: UpdateDesign }) {
  return (
    <div className="space-y-8">
      <fieldset className="space-y-3">
        <legend className="font-bold">1. เลือกขวด</legend>
        <div className="flex gap-3">
          {(Object.keys(BOTTLE_LABELS) as BottleSlug[]).map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => update('bottle', slug)}
              aria-pressed={design.bottle === slug}
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                design.bottle === slug ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300'
              }`}
            >
              {BOTTLE_LABELS[slug]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-bold">2. สีเครื่องดื่ม</legend>
        <div className="flex flex-wrap items-center gap-2">
          {BEVERAGE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              title={p.name}
              aria-label={p.name}
              aria-pressed={design.liquidColor.toLowerCase() === p.color.toLowerCase()}
              onClick={() => update('liquidColor', p.color)}
              className={`h-10 w-10 rounded-full border-2 ${
                design.liquidColor.toLowerCase() === p.color.toLowerCase() ? 'border-neutral-900 ring-2 ring-neutral-900/30' : 'border-white shadow'
              }`}
              style={{ backgroundColor: p.color }}
            />
          ))}
          <label className="ml-2 flex items-center gap-2 text-sm text-neutral-600">
            สีอื่น ๆ
            <input
              type="color"
              value={design.liquidColor}
              onChange={(e) => update('liquidColor', e.target.value)}
              className="h-10 w-10 cursor-pointer rounded border border-neutral-300"
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-bold">3. โลโก้และชื่อแบรนด์</legend>
        <div>
          <label htmlFor="brandName" className="mb-1 block text-sm font-medium">
            ชื่อแบรนด์
          </label>
          <input
            id="brandName"
            value={design.brandName}
            maxLength={40}
            onChange={(e) => update('brandName', e.target.value)}
            placeholder="เช่น สวนชาใจดี"
            className={inputCls}
          />
        </div>
        <LogoUploader value={design.logoImage} onChange={(v) => update('logoImage', v)} />
        {!design.logoImage && (
          <div className="flex gap-2">
            {TEXT_STYLES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => update('textStyle', t.id)}
                aria-pressed={design.textStyle === t.id}
                className={`rounded-lg border px-3 py-1.5 text-sm ${
                  design.textStyle === t.id ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-bold">4. ฉากโฆษณา</legend>
        <div className="flex flex-wrap gap-2">
          {SCENES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => update('scene', s.id)}
              aria-pressed={design.scene === s.id}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                design.scene === s.id ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-5 w-5 rounded-full border border-black/10"
                style={{ background: `linear-gradient(${s.bgFrom}, ${s.bgTo})` }}
              />
              {s.name}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="tagline" className="mb-1 block text-sm font-medium">
            สโลแกน (ไม่บังคับ)
          </label>
          <input
            id="tagline"
            value={design.tagline}
            maxLength={60}
            onChange={(e) => update('tagline', e.target.value)}
            placeholder="เช่น ชาแท้จากยอดดอย"
            className={inputCls}
          />
        </div>
      </fieldset>
    </div>
  );
}
