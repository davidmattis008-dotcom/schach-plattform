const blockedUsernameTerms = [
  "asshole",
  "bastard",
  "bitch",
  "bullshit",
  "cocksucker",
  "connard",
  "cunt",
  "dahmer",
  "dickhead",
  "dummkopf",
  "encule",
  "faggot",
  "fuck",
  "goebbels",
  "himmler",
  "hitler",
  "hurensohn",
  "idiot",
  "ibne",
  "joder",
  "kkk",
  "moron",
  "mussolini",
  "nazi",
  "nigger",
  "motherfucker",
  "osamabinladen",
  "pendejo",
  "pidor",
  "polpot",
  "porra",
  "putain",
  "puta",
  "puttana",
  "pierdol",
  "orospu",
  "retard",
  "saddamhussein",
  "salope",
  "scheisse",
  "schlampe",
  "schwuchtel",
  "shit",
  "slut",
  "stalin",
  "stupid",
  "stronzo",
  "suka",
  "siktir",
  "sharmuta",
  "tedbundy",
  "viado",
  "whore",
  "wichser",
  "kurwa",
  "chuj",
  "kuso",
  "kosomak",
  "blyat",
  "binladen",
  "breivik",
  "caralho",
  "charlesmanson",
  "fick",
  "mierda",
  "mudak",
  "mutterficker",
  "arsch",
  "cabron",
] as const;

const leetspeakMap: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
};

function normalizeUsername(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[013457]/g, (character) => leetspeakMap[character])
    .replace(/[^a-z]/g, "")
    .replace(/([a-z])\1+/g, "$1");
}

export function getUsernameModerationError(value: string) {
  const normalized = normalizeUsername(value);
  return blockedUsernameTerms.some((term) => normalized.includes(term))
    ? "Dieser Benutzername ist nicht erlaubt. Bitte wähle einen anderen."
    : null;
}
