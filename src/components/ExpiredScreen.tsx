import { motion } from 'framer-motion';
import { MapPinOff } from 'lucide-react';

interface ExpiredScreenProps {
  message: string;
}

export function ExpiredScreen({ message }: ExpiredScreenProps) {
  return (
    <div className="status-screen status-screen--expired">
      <motion.div
        className="status-card"
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 18 }}
      >
        <div className="status-card__icon">
          <MapPinOff size={26} strokeWidth={2.2} />
        </div>
        <h1>Esse link não está mais disponível</h1>
        <p>{message}</p>
      </motion.div>
    </div>
  );
}