import { describe, expect, test } from "vitest";
import { computeYearStats, parseYear, type YearItem } from "@/lib/year-stats";

const item = (over: Partial<YearItem>): YearItem => ({
  score: 80,
  hoursPlayed: 10,
  finishedOn: null,
  createdAt: "2026-01-15T10:00:00Z",
  name: "Juego",
  slug: "juego",
  coverImageId: null,
  genres: ["Shooter"],
  ...over,
});

describe("computeYearStats", () => {
  test("el año sale de la fecha de finalización (o, si no hay, de cuándo se calificó)", () => {
    const stats = computeYearStats(
      [
        item({ slug: "a", finishedOn: "2025-03-10", createdAt: "2026-11-20T00:00:00Z" }),
        item({ slug: "b", finishedOn: null, createdAt: "2026-11-20T00:00:00Z" }),
      ],
      2025,
    );
    expect(stats.count).toBe(1);
    expect(stats.byMonth[2]).toBe(1); // marzo
    expect(computeYearStats([item({ slug: "b", createdAt: "2026-11-20T00:00:00Z" })], 2026).count).toBe(1);
  });

  test("horas ignoran los vacíos; promedio con un decimal; mejor nota con desempate por la más reciente", () => {
    const stats = computeYearStats(
      [
        item({ slug: "a", score: 95, hoursPlayed: 10.5, finishedOn: "2025-02-01" }),
        item({ slug: "b", score: 95, hoursPlayed: null, finishedOn: "2025-06-01" }),
        item({ slug: "c", score: 60, hoursPlayed: 4, finishedOn: "2025-01-01" }),
      ],
      2025,
    );
    expect(stats.hours).toBe(14.5);
    expect(stats.average).toBe(83.3);
    expect(stats.best?.slug).toBe("b");
    expect(stats.top3.map((x) => x.slug)).toEqual(["b", "a", "c"]);
  });

  test("género favorito: el primer género de cada juego, el que más se repite", () => {
    const stats = computeYearStats(
      [
        item({ slug: "a", genres: ["RPG", "Action"], finishedOn: "2025-01-01" }),
        item({ slug: "b", genres: ["RPG"], finishedOn: "2025-01-02" }),
        item({ slug: "c", genres: ["Shooter"], finishedOn: "2025-01-03" }),
        item({ slug: "d", genres: [], finishedOn: "2025-01-04" }),
      ],
      2025,
    );
    expect(stats.topGenre).toBe("RPG");
  });

  test("año sin juegos", () => {
    const stats = computeYearStats([item({ finishedOn: "2024-05-05" })], 2025);
    expect(stats).toMatchObject({ count: 0, hours: 0, average: null, best: null, topGenre: null, top3: [] });
    expect(stats.byMonth).toEqual(Array(12).fill(0));
  });
});

describe("computeYearStats undated", () => {
  test("cuenta los juegos del año que no tienen fecha de finalización", () => {
    const stats = computeYearStats(
      [
        item({ slug: "a", finishedOn: "2026-03-10" }),
        item({ slug: "b", finishedOn: null, createdAt: "2026-11-20T00:00:00Z" }),
        item({ slug: "c", finishedOn: null, createdAt: "2025-11-20T00:00:00Z" }),
      ],
      2026,
    );
    expect(stats.undated).toBe(1);
  });
});

describe("parseYear", () => {
  const now = new Date("2026-11-27T12:00:00Z");
  test("un año entre 1970 y el actual", () => {
    expect(parseYear("2025", now)).toBe(2025);
    expect(parseYear("2026", now)).toBe(2026);
    expect(parseYear("abc", now)).toBeNull();
    expect(parseYear("1969", now)).toBeNull();
    expect(parseYear("3000", now)).toBeNull();
    expect(parseYear("2025.5", now)).toBeNull();
  });
});
