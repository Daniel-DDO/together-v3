/**
 * Decide o que mostrar no lugar do nome: nome completo se for curto,
 * só o primeiro nome se for grande (pra não quebrar o layout do header
 * em telas estreitas).
 */
const MAX_FULL_NAME_LENGTH = 16;

export function formatDisplayName(fullName: string): string {
  const trimmed = fullName.trim();

  if (trimmed.length <= MAX_FULL_NAME_LENGTH) {
    return trimmed;
  }

  const [firstName] = trimmed.split(/\s+/);
  return firstName || trimmed;
}