import { motion } from 'framer-motion';
import { Radio } from 'lucide-react';
import { formatDisplayName } from '../utils/formatName';

interface HeaderProps {
  herName: string;
}

export function Header({ herName }: HeaderProps) {
  const displayName = formatDisplayName(herName);
  const initial = herName.trim().charAt(0).toUpperCase() || '•';

  return (
    <div className="share-header-bar">
      <motion.header
        className="share-header"
        initial={{ y: -32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 18 }}
      >
        <div className="share-header__avatar" aria-hidden="true">
          {initial}
        </div>
        <div className="share-header__text">
          <p className="share-header__title">
            <strong>{displayName}</strong> compartilhou a localização com você
          </p>
          <p className="share-header__subtitle">
            <Radio size={13} className="share-header__live-icon" aria-hidden="true" />
            Acompanhe em tempo real
          </p>
        </div>
      </motion.header>
    </div>
  );
}