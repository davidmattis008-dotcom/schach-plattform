export function getFriendInviteText(registrationUrl: string): string {
  return `Ich lade dich zu CHESSCAGE ein. Registriere dich hier: ${registrationUrl}`;
}

export function getFriendInvitePath(value: string, origin: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.origin !== origin || url.pathname !== "/auth/register" || url.username || url.password) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
