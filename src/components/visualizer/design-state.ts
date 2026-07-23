import { BEVERAGE_PRESETS } from './beverage-presets';
import { SCENES, type SceneId } from './scenes';
import { type TextStyleId } from './text-styles';

export type BottleSlug = 'round-clear-250' | 'round-clear-1000';
export type { SceneId, TextStyleId };

export type DesignState = {
  bottle: BottleSlug;
  liquidColor: string; // hex, e.g. '#C75B12'
  brandName: string; // label text (when no logo image) and ad headline
  logoImage: string | null; // data URI of uploaded logo
  textStyle: TextStyleId;
  scene: SceneId;
  tagline: string;
};

export const BOTTLE_LABELS: Record<BottleSlug, string> = {
  'round-clear-250': 'ขวดกลมใส 250 มล.',
  'round-clear-1000': 'ขวดกลมใส 1,000 มล.',
};

export const DEFAULT_DESIGN: DesignState = {
  bottle: 'round-clear-250',
  liquidColor: '#C75B12',
  brandName: '',
  logoImage: null,
  textStyle: 'classic',
  scene: 'studio',
  tagline: '',
};

export function liquidColorLabel(hex: string): string {
  const preset = BEVERAGE_PRESETS.find((p) => p.color.toLowerCase() === hex.toLowerCase());
  return preset ? `${preset.name} (${hex})` : hex;
}

export function formatDesignSummary(d: DesignState): string {
  const scene = SCENES.find((s) => s.id === d.scene);
  return [
    `ขวด: ${BOTTLE_LABELS[d.bottle]}`,
    `สีเครื่องดื่ม: ${liquidColorLabel(d.liquidColor)}`,
    d.brandName && `แบรนด์: ${d.brandName}`,
    d.logoImage ? 'โลโก้: อัปโหลดโลโก้ (ดูไฟล์แนบ)' : d.brandName ? 'โลโก้: ข้อความชื่อแบรนด์' : '',
    scene && `ฉากโฆษณา: ${scene.name}`,
    d.tagline && `สโลแกน: ${d.tagline}`,
  ]
    .filter(Boolean)
    .join('\n');
}
