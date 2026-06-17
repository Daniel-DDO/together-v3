import type { LocalizacaoPublicaDTO } from '../types/location';

/**
 * Base URL da API (backend), configurada via variável de ambiente do Vite.
 */
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://together-back-if3h9.ondigitalocean.app';

/**
 * Erro de compartilhamento de localização.
 * `terminal: true` => link inexistente/expirado/encerrado (400, 404 ou 410).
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

/**
 * Status que o back usa pra dizer "esse compartilhamento não existe (mais)":
 * - 404 => token não encontrado
 * - 410 => encerrado/expirado (caso venha a ser usado)
 * - 400 => é o que o back está retornando hoje pro caso "já foi encerrada",
 *   no formato padrão do Spring (@ControllerAdvice / ErrorAttributes):
 *   { timestamp, status, error, message }
 */
const TERMINAL_STATUSES = new Set([400, 404, 410]);

/** Tenta extrair o campo `message` do corpo de erro do Spring. Se não der, retorna null. */
async function extractBackendMessage(response: Response): Promise<string | null> {
  try {
    const body = await response.json();
    if (body && typeof body.message === 'string' && body.message.trim().length > 0) {
      return body.message.trim();
    }
  } catch {
    // corpo vazio ou não-JSON — sem problema, cai no fallback genérico
  }
  return null;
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

  if (TERMINAL_STATUSES.has(response.status)) {
    const backendMessage = await extractBackendMessage(response);
    throw new LocationShareError(
      backendMessage ?? 'Esse compartilhamento não foi encontrado, expirou ou foi encerrado.',
      true,
      response.status,
    );
  }

  if (!response.ok) {
    throw new LocationShareError('O servidor não respondeu como esperado.', false, response.status);
  }

  return response.json();
}