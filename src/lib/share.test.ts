import { afterEach, describe, expect, test, vi } from "vitest";
import { siteUrl, truncateTitle } from "@/lib/share";

describe("truncateTitle", () => {
  test("deja igual los títulos cortos", () => {
    expect(truncateTitle("Hades", 40)).toBe("Hades");
  });
  test("corta los largos con … sin dejar un espacio antes", () => {
    const long = "The Legend of Zelda Tears of the Kingdom Deluxe";
    const out = truncateTitle(long, 40);
    expect(out.length).toBeLessThanOrEqual(40);
    expect(out.endsWith("…")).toBe(true);
    expect(out.endsWith(" …")).toBe(false);
  });
});

describe("siteUrl", () => {
  afterEach(() => vi.unstubAllEnvs());
  test("usa la URL de Vercel si no hay variable", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(siteUrl()).toBe("https://hundo-brown.vercel.app");
  });
  test("usa NEXT_PUBLIC_SITE_URL si está (por ejemplo, con dominio propio)", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://hundo.gg");
    expect(siteUrl()).toBe("https://hundo.gg");
  });
});
