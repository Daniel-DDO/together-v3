import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MapPinned } from 'lucide-react';
import { extractToken } from '../utils/extractToken';
import './TokenEntry.css';

export function TokenEntry() {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const token = extractToken(value);
    if (!token) {
      setError('Cole o link ou o código que você recebeu.');
      return;
    }

    setError(null);
    navigate(`/${token}`);
  };

  return (
    <div className="token-entry">
      <span className="token-entry__blob token-entry__blob--pink" aria-hidden="true" />
      <span className="token-entry__blob token-entry__blob--purple" aria-hidden="true" />

      <motion.div
        className="token-entry__card"
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 150, damping: 18 }}
      >
        <div className="token-entry__icon">
          <MapPinned size={26} strokeWidth={2.2} />
        </div>

        <h1>Acompanhar localização</h1>
        <p className="token-entry__subtitle">
          Cole o link que você recebeu, ou só o código de compartilhamento, pra ver onde a
          pessoa está em tempo real.
        </p>

        <form className="token-entry__form" onSubmit={handleSubmit}>
          <input
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="token-entry__input"
            placeholder="Cole o link ou o código aqui"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'token-entry-error' : undefined}
          />

          <button type="submit" className="token-entry__button">
            Acompanhar
            <ArrowRight size={17} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </form>

        {error && (
          <motion.p
            id="token-entry-error"
            className="token-entry__error"
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {error}
          </motion.p>
        )}

        <p className="token-entry__hint">
          Não tem um código? Peça pra quem vai compartilhar a localização te enviar o link.
        </p>
      </motion.div>
    </div>
  );
}