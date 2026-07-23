export type SceneId = 'studio' | 'cafe' | 'fruity' | 'minimal';

export type Scene = {
  id: SceneId;
  name: string;
  bgFrom: string;
  bgTo: string;
  accentColor: string;
  textColor: string;
  shadowOpacity: number;
};

export const SCENES: Scene[] = [
  { id: 'studio', name: 'สตูดิโอ', bgFrom: '#F5F1EC', bgTo: '#E2D9CE', accentColor: '#D8CCBC', textColor: '#3D3226', shadowOpacity: 0.18 },
  { id: 'cafe', name: 'คาเฟ่อบอุ่น', bgFrom: '#F3E5D3', bgTo: '#D9B98F', accentColor: '#C89F6B', textColor: '#4A2C17', shadowOpacity: 0.22 },
  { id: 'fruity', name: 'สดชื่นผลไม้', bgFrom: '#FFF3D6', bgTo: '#FFD98E', accentColor: '#FFB84D', textColor: '#8A4B08', shadowOpacity: 0.15 },
  { id: 'minimal', name: 'มินิมอล', bgFrom: '#FFFFFF', bgTo: '#EFEFEA', accentColor: '#E3E3DC', textColor: '#26261F', shadowOpacity: 0.1 },
];
