/**
 * Espelha o DTO público retornado por:
 * GET /public/location-sharing/{token}
 *
 * `nome` é OPCIONAL e ainda não existe no back hoje — é só um campo
 * que já deixamos previsto aqui. Se o time de back adicionar
 * `nome: string` na resposta (nome de quem está compartilhando),
 * a tela já passa a usá-lo automaticamente, sem precisar mudar nada
 * no front. Até lá, caímos no fallback genérico "Ela".
 */
export interface LocalizacaoPublicaDTO {
  latitude: number;
  longitude: number;
  atualizadoEm: string; // ISO-8601, ex: "2026-06-16T14:32:10-03:00"
  nome?: string;
}

export interface Coords {
  lat: number;
  lng: number;
}

export type SharedLocationStatus =
  | 'loading'
  | 'success'
  | 'transient-error'
  | 'terminal-error';

export interface SharedLocationState {
  status: SharedLocationStatus;
  data: LocalizacaoPublicaDTO | null;
  errorMessage: string | null;
}

export type ViewerLocationStatus =
  | 'idle'
  | 'locating'
  | 'granted'
  | 'denied'
  | 'unsupported';

export interface ViewerLocationState {
  status: ViewerLocationStatus;
  coords: Coords | null;
}

export interface FocusRequest {
  target: 'her' | 'me';
  id: number;
}