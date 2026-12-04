// "Mi año en Hundo": las estadísticas de un jugador en un año (lógica pura).
// El año de cada juego es el de su fecha de finalización; si no la cargó, el de
// cuándo lo calificó.

export type YearItem = {
  score: number;
  hoursPlayed: number | null;
  finishedOn: string | null; // "AAAA-MM-DD"
  createdAt: string; // ISO
  name: string;
  slug: string;
  coverImageId: string | null;
  genres: string[];
};

export type YearStats = {
  count: number;
  hours: number;
  average: number | null; // con un decimal
  best: YearItem | null;
  topGenre: string | null;
  byMonth: number[]; // 12 posiciones: enero = 0
  top3: YearItem[];
  /** Juegos de este año sin fecha de finalización (cuentan por cuándo se calificaron). */
  undated: number;
};

/** Año y mes (0-11) que le corresponden a un juego. */
function when(item: YearItem): { year: number; month: number; time: number } {
  if (item.finishedOn) {
    const [y, m, d] = item.finishedOn.split("-").map(Number);
    return { year: y!, month: m! - 1, time: Date.UTC(y!, m! - 1, d!) };
  }
  const date = new Date(item.createdAt);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth(), time: date.getTime() };
}

export function computeYearStats(items: YearItem[], year: number): YearStats {
  const inYear = items.map((item) => ({ item, ...when(item) })).filter((x) => x.year === year);

  const byMonth = Array(12).fill(0) as number[];
  let hours = 0;
  let sum = 0;
  const genres = new Map<string, number>();
  for (const x of inYear) {
    byMonth[x.month]! += 1;
    hours += x.item.hoursPlayed ?? 0;
    sum += x.item.score;
    const genre = x.item.genres[0];
    if (genre) genres.set(genre, (genres.get(genre) ?? 0) + 1);
  }

  // Mejores notas primero; si empatan, la más reciente.
  const ranked = [...inYear].sort((a, b) => b.item.score - a.item.score || b.time - a.time).map((x) => x.item);
  const topGenre = [...genres.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? null;

  return {
    count: inYear.length,
    hours: Math.round(hours * 10) / 10,
    average: inYear.length > 0 ? Math.round((sum / inYear.length) * 10) / 10 : null,
    best: ranked[0] ?? null,
    topGenre,
    byMonth,
    top3: ranked.slice(0, 3),
    undated: inYear.filter((x) => !x.item.finishedOn).length,
  };
}

/** Año de la URL: entero entre 1970 y el año actual; si no, null (404). */
export function parseYear(v: string, now: Date): number | null {
  if (!/^\d{4}$/.test(v)) return null;
  const year = Number(v);
  return year >= 1970 && year <= now.getUTCFullYear() ? year : null;
}
