export type DesignHandoff = { summary: string; image: string; product: string };

export const DESIGN_STORAGE_KEY = 'yindee2018:design';

export function saveDesignHandoff(storage: Storage, h: DesignHandoff): void {
  try {
    storage.setItem(DESIGN_STORAGE_KEY, JSON.stringify(h));
  } catch {
    // Quota or private-mode failure: the contact page will simply show no design card.
  }
}

export function loadDesignHandoff(storage: Storage): DesignHandoff | null {
  try {
    const raw = storage.getItem(DESIGN_STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<DesignHandoff>;
    if (typeof p.summary !== 'string' || typeof p.image !== 'string' || typeof p.product !== 'string') return null;
    return { summary: p.summary, image: p.image, product: p.product };
  } catch {
    return null;
  }
}

export function clearDesignHandoff(storage: Storage): void {
  try {
    storage.removeItem(DESIGN_STORAGE_KEY);
  } catch {
    // ignore
  }
}
