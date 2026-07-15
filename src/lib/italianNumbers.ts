// Converte un numero intero 0-99 in parole italiane.
// Serve a rendere la lettura TTS più naturale (es. "dieci" invece di "10").

const UNITS = [
  "zero",
  "uno",
  "due",
  "tre",
  "quattro",
  "cinque",
  "sei",
  "sette",
  "otto",
  "nove",
  "dieci",
  "undici",
  "dodici",
  "tredici",
  "quattordici",
  "quindici",
  "sedici",
  "diciassette",
  "diciotto",
  "diciannove",
];

const TENS: Record<number, string> = {
  2: "venti",
  3: "trenta",
  4: "quaranta",
  5: "cinquanta",
  6: "sessanta",
  7: "settanta",
  8: "ottanta",
  9: "novanta",
};

export function italianNumber(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  const abs = Math.abs(Math.trunc(n));
  if (abs < 20) return UNITS[abs];
  if (abs < 100) {
    const t = Math.floor(abs / 10);
    const u = abs % 10;
    const base = TENS[t];
    if (u === 0) return base;
    // Elisione della vocale finale prima di "uno" e "otto" (es. ventuno, ventotto).
    if (u === 1 || u === 8) {
      return base.slice(0, -1) + UNITS[u];
    }
    return base + UNITS[u];
  }
  return String(abs);
}