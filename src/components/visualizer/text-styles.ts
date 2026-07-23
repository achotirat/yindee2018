export type TextStyleId = 'classic' | 'modern' | 'fun';
export type TextStyle = { id: TextStyleId; name: string };

export const TEXT_STYLES: TextStyle[] = [
  { id: 'classic', name: 'คลาสสิก' },
  { id: 'modern', name: 'โมเดิร์น' },
  { id: 'fun', name: 'สนุก' },
];
