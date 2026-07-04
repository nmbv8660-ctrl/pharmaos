'use client';

export function normalize(s: string): string {
  return (s || '').toLowerCase().trim().replace(/[\s\-_,.()[\]{}'"\\/]+/g, ' ').replace(/\s+/g, ' ');
}

export function fuzzyCharMatch(query: string, target: string): boolean {
  const q = normalize(query);
  const t = normalize(target);
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (q[qi] === t[ti]) qi++;
  }
  return qi === q.length;
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev = new Array(n + 1);
  const curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

export interface SearchResult<T> {
  item: T;
  score: number;
  matchedField: string;
}

export function fuzzySearch<T>(
  items: T[],
  query: string,
  fields: Array<{ field: (item: T) => string; weight: number; name: string }>,
  maxResults: number = 50
): SearchResult<T>[] {
  const q = (query || '').trim();
  if (!q) return [];
  const qNorm = normalize(q);
  const results: SearchResult<T>[] = [];
  for (const item of items) {
    let bestScore = Infinity;
    let bestField = '';
    for (const { field, weight, name } of fields) {
      const val = normalize(field(item));
      if (!val) continue;
      let score = Infinity;
      // Exact match
      if (val === qNorm) { score = 0; }
      // Starts with query
      else if (val.startsWith(qNorm)) { score = 1; }
      // Substring match
      else if (val.includes(qNorm)) { score = 2; }
      else {
        const words = val.split(' ');
        // Word starts with query
        const wordMatch = words.some(w => w.startsWith(qNorm));
        if (wordMatch) { score = 3; }
        // Word-level fuzzy: check each word for close match
        else {
          let bestWordScore = Infinity;
          for (const w of words) {
            if (w.length < 2) continue;
            // Levenshtein against each word (not the full value)
            if (qNorm.length <= 15) {
              const dist = levenshtein(qNorm, w);
              const threshold = Math.max(1, Math.ceil(qNorm.length * 0.3));
              if (dist <= threshold) {
                const wordScore = 5 + dist + (w.length - qNorm.length) * 0.1;
                if (wordScore < bestWordScore) bestWordScore = wordScore;
              }
            }
          }
          if (bestWordScore < Infinity) {
            score = bestWordScore;
          }
          // Fuzzy char match (abbreviation) — only for short queries
          else if (qNorm.length <= 6 && fuzzyCharMatch(qNorm, val)) {
            const compactness = val.length / qNorm.length;
            if (compactness <= 4) { // Don't match if target is too long
              score = 6 + (1 / compactness);
            }
          }
        }
      }
      if (score < Infinity) {
        const weightedScore = score * weight;
        if (weightedScore < bestScore) { bestScore = weightedScore; bestField = name; }
      }
    }
    if (bestScore < Infinity) {
      results.push({ item, score: bestScore, matchedField: bestField });
    }
  }
  results.sort((a, b) => a.score - b.score);
  return results.slice(0, maxResults);
}
