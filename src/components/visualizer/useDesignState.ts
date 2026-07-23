'use client';

import { useCallback, useState } from 'react';
import { DEFAULT_DESIGN, type DesignState } from './design-state';
import { hasBottleTemplate } from './bottle-templates';

export type UpdateDesign = <K extends keyof DesignState>(key: K, value: DesignState[K]) => void;

export function useDesignState(initialBottle?: string | null) {
  const [design, setDesign] = useState<DesignState>(() =>
    initialBottle && hasBottleTemplate(initialBottle)
      ? { ...DEFAULT_DESIGN, bottle: initialBottle }
      : DEFAULT_DESIGN
  );
  const update: UpdateDesign = useCallback((key, value) => {
    setDesign((d) => ({ ...d, [key]: value }));
  }, []);
  return { design, update };
}
