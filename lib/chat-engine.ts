import { fallback, intents, stopWords, type Intent } from "@/content/chat";

export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Levenshtein distance with an early exit once it exceeds `max`. */
export function levenshtein(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function singular(word: string) {
  if (word.length > 3 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

function tokenScore(token: string, pattern: string): number {
  if (token === pattern) return 1;
  if (singular(token) === singular(pattern)) return 1;
  // Typo tolerance: words of 5+ letters may be off by one edit. A typo counts as a full match; ties then go
  // to the earlier intent, as the brief specifies.
  if (token.length >= 5 && pattern.length >= 5 && levenshtein(token, pattern, 1) <= 1) return 1;
  return 0;
}

export function scoreIntent(text: string, tokens: string[], intent: Intent): number {
  let score = 0;
  const padded = ` ${text} `;
  const words = intent.patterns.filter((p) => !p.includes(" "));
  for (const phrase of intent.patterns) {
    if (phrase.includes(" ") && padded.includes(` ${phrase} `)) score += 2;
  }
  for (const token of tokens) {
    let best = 0;
    for (const p of words) {
      best = Math.max(best, tokenScore(token, p));
      if (best === 1) break;
    }
    score += best;
  }
  return score;
}

export function matchIntent(input: string): Intent {
  const text = normalize(input);
  if (!text) return fallback;
  const tokens = text.split(" ").filter((t) => t && !stopWords.has(t));
  let best: Intent = fallback;
  let bestScore = 0;
  // Strict ">" keeps the earlier intent on ties (brief C8.3 order).
  for (const intent of intents) {
    const s = scoreIntent(text, tokens, intent);
    if (s > bestScore) {
      best = intent;
      bestScore = s;
    }
  }
  return bestScore >= 1 ? best : fallback;
}
