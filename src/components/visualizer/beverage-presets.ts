export type BeveragePreset = { id: string; name: string; color: string };

export const BEVERAGE_PRESETS: BeveragePreset[] = [
  { id: 'thai-tea', name: 'ชาไทย', color: '#C75B12' },
  { id: 'green-tea', name: 'ชาเขียว', color: '#7BA05B' },
  { id: 'honey', name: 'น้ำผึ้ง', color: '#E8A317' },
  { id: 'coffee', name: 'กาแฟ', color: '#4A2C17' },
  { id: 'butterfly-pea', name: 'น้ำอัญชัน', color: '#3B4CC0' },
  { id: 'strawberry', name: 'สตรอว์เบอร์รี่', color: '#D3305D' },
  { id: 'clear', name: 'น้ำใส', color: '#DCEEF5' },
];
