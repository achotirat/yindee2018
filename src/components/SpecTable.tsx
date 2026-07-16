import type { Product } from '@/lib/schema';
import { SHAPE_LABELS, COLOR_LABELS } from '@/lib/schema';

export function SpecTable({ product: p }: { product: Product }) {
  const rows: [string, string][] = [
    ['ความจุ', `${p.capacityMl.toLocaleString('th-TH')} มล.`],
    ['รูปทรง', SHAPE_LABELS[p.shape]],
    ['สี', COLOR_LABELS[p.color]],
  ];
  if (p.neckSizeMm) rows.push(['ขนาดปากขวด', `${p.neckSizeMm} มม.`]);
  if (p.dimensions) rows.push(['ขนาด', `Ø${p.dimensions.diameterMm} × ${p.dimensions.heightMm} มม.`]);
  if (p.capOptions.length) rows.push(['ฝาที่รองรับ', p.capOptions.join(', ')]);
  if (p.piecesPerBox) rows.push(['จำนวนต่อลัง', `${p.piecesPerBox} ใบ`]);

  return (
    <div className="overflow-hidden rounded-xl border border-ink/10 lg:rounded-[14px]">
      {rows.map(([k, v], i) => (
        <div
          key={k}
          className={`flex items-baseline px-4 py-3 lg:px-[18px] ${
            i % 2 === 0 ? 'bg-surface' : 'bg-white'
          }`}
        >
          <span className="w-[120px] shrink-0 text-[13px] text-muted lg:w-[150px] lg:text-sm">
            {k}
          </span>
          <span className="text-[13px] font-semibold text-ink lg:text-sm">{v}</span>
        </div>
      ))}
    </div>
  );
}
