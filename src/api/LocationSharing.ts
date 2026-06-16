import type { LocalizacaoPublicaDTO } from '../types/location';

/**
 * Base URL da API (backend), configurada via variável de ambiente do Vite.
 * Veja .env.example — em produção, defina VITE_API_BASE_URL no host do front.
 */
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://together-back-if3h9.ondigitalocean.app';

/**
 * Erro de compartilhamento de localização.
 * `terminal: true` => link inexistente/expirado/encerrado (404 ou 410).
 *   Nesse caso o polling deve parar, não tem sentido tentar de novo.
 * `terminal: false` => falha passageira (rede, 5xx, timeout).
 *   Nesse caso vale tentar de novo no próximo ciclo.
 */
export class LocationShareError extends Error {
  readonly terminal: boolean;
  readonly status?: number;

  constructor(message: string, terminal: boolean, status?: number) {
    super(message);
    this.name = 'LocationShareError';
    this.terminal = terminal;
    this.status = status;
  }
}

export async function fetchSharedLocation(
  token: string,
  signal?: AbortSignal,
): Promise<LocalizacaoPublicaDTO> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/public/location-sharing/${token}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
  } catch {
    // Falha de rede (offline, CORS bloqueado, DNS, etc.) — tratamos como passageira.
    throw new LocationShareError('Não foi possível conectar agora.', false);
  }

  if (response.status === 404 || response.status === 410) {
    throw new LocationShareError(
      'O compartilhamento foi encerrado ou o link expirou.',
      true,
      response.status,
    );
  }

  if (!response.ok) {
    throw new LocationShareError('O servidor não respondeu como esperado.', false, response.status);
  }

  return response.json();
}