export const FRIEND_INVITE_URL = "https://www.chesscage.com/auth/register";

export function getFriendInviteText(registrationUrl: string): string {
  return `Ich lade dich zu CHESSCAGE ein. Registriere dich hier: ${registrationUrl}`;
}
