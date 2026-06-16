import { motion } from 'framer-motion';
import { Loader2, MapPin, Navigation } from 'lucide-react';
import type { ViewerLocationStatus } from '../types/location';

interface ActionButtonsProps {
  onFocusHer: () => void;
  onFocusMe: () => void;
  myLocationStatus: ViewerLocationStatus;
}

export function ActionButtons({ onFocusHer, onFocusMe, myLocationStatus }: ActionButtonsProps) {
  const isLocating = myLocationStatus === 'locating';

  return (
    <div className="action-stack">
      <motion.button
        type="button"
        className="action-btn action-btn--pink"
        onClick={onFocusHer}
        whileTap={{ scale: 0.92 }}
        whileHover={{ scale: 1.05 }}
        initial={{ opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.45, type: 'spring', stiffness: 200, damping: 16 }}
        aria-label="Ver onde ela está"
        title="Ver onde ela está"
      >
        <MapPin size={20} strokeWidth={2.4} />
      </motion.button>

      <motion.button
        type="button"
        className="action-btn action-btn--purple"
        onClick={onFocusMe}
        whileTap={{ scale: 0.92 }}
        whileHover={{ scale: 1.05 }}
        initial={{ opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 200, damping: 16 }}
        aria-label="Ver onde eu estou"
        title="Ver onde eu estou"
      >
        {isLocating ? (
          <Loader2 size={19} strokeWidth={2.4} className="spin" />
        ) : (
          <Navigation size={19} strokeWidth={2.4} />
        )}
      </motion.button>
    </div>
  );
}