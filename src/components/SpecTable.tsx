import type { Product } from '@/lib/schema';
import { SHAPE_LABELS, COLOR_LABELS } from '@/lib/schema';

export function SpecTable({ product: p }: { product: Product }) {
  const rows: [string, string][] = [
    ['ความจุ', `${p.capacityMl.toLocaleString('th-TH')} มล.`],
    ['รูปทรง', SHAPE_LABELS[p.shape]],
    ['สี', COLOR_LABELS[p.color]],
  ];
  if (p.neckSizeMm) rows.push(['ขนาดปากขวด', `${p.neckSizeMm} มม.`]);
  if (p.dimensions) rows.push(['ขนาด (สูง × กว้าง)', `${p.dimensions.heightMm} × ${p.dimensions.diameterMm} มม.`]);
  if (p.capOptions.length) rows.push(['ฝาที่รองรับ', p.capOptions.join(', ')]);
  if (p.piecesPerBox) rows.push(['จำนวนต่อลัง', `${p.piecesPerBox} ใบ`]);
  return (
    <table className="w-full text-sm">
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k} className="border-b border-neutral-100">
            <th scope="row" className="w-40 py-2 pr-4 text-left font-medium text-neutral-500">{k}</th>
            <td className="py-2">{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
