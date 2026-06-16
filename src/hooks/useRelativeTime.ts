import { useEffect, useState } from 'react';

/** Retorna um rótulo de tempo relativo ("agora", "há 12s", "há 3 min") que se atualiza sozinho. */
export function useRelativeTime(isoDate: string | null | undefined): string {
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (!isoDate) {
      setLabel('');
      return;
    }

    const target = new Date(isoDate).getTime();

    const update = () => {
      const diffSec = Math.max(0, Math.round((Date.now() - target) / 1000));

      if (diffSec < 10) setLabel('agora');
      else if (diffSec < 60) setLabel(`há ${diffSec}s`);
      else if (diffSec < 3600) setLabel(`há ${Math.round(diffSec / 60)} min`);
      else setLabel(`há ${Math.round(diffSec / 3600)} h`);
    };

    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [isoDate]);

  return label;
}