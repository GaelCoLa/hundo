import { describe, expect, test } from "vitest";
import { isPlaceholderUsername, oauthRedirectTo, passwordStrength, resetResponse, suggestUsername } from "@/lib/auth-helpers";

describe("isPlaceholderUsername", () => {
  test("reconoce el usuario provisorio que asigna la base (player_ + 8 hexadecimales)", () => {
    expect(isPlaceholderUsername("player_1a2b3c4d")).toBe(true);
    expect(isPlaceholderUsername("player_xyz")).toBe(false);
    expect(isPlaceholderUsername("gaelcola")).toBe(false);
    expect(isPlaceholderUsername("player_1A2B3C4D")).toBe(false);
  });
});

describe("passwordStrength", () => {
  test("0 si es muy corta; suma por largo, mayúsculas y minúsculas, números y símbolos", () => {
    expect(passwordStrength("abc")).toBe(0);
    expect(passwordStrength("abcdefgh")).toBe(0);
    expect(passwordStrength("abcdefgh1")).toBe(1);
    expect(passwordStrength("Abcdefgh1!")).toBe(3);
    expect(passwordStrength("Abcdefghijk1!")).toBe(4);
  });
});

describe("oauthRedirectTo", () => {
  test("vuelve a /auth/confirm y de ahí a la bienvenida con el destino original", () => {
    expect(oauthRedirectTo("https://h.app", "es", "/games/hades")).toBe(
      "https://h.app/auth/confirm?next=%2Fes%2Fwelcome%3Fnext%3D%252Fgames%252Fhades",
    );
  });
  test("un destino externo se reemplaza por la portada (no se puede redirigir afuera)", () => {
    for (const bad of ["https://evil.com", "//evil.com", undefined]) {
      expect(oauthRedirectTo("https://h.app", "es", bad)).toBe("https://h.app/auth/confirm?next=%2Fes%2Fwelcome%3Fnext%3D%252F");
    }
  });
});

describe("suggestUsername", () => {
  test("arma un usuario válido a partir del nombre de Google", () => {
    expect(suggestUsername("Gael Canacari")).toBe("gael_canacari");
    expect(suggestUsername("José Pérez")).toBe("jose_perez");
    expect(suggestUsername("  Ana  ")).toBe("ana");
    expect(suggestUsername("Un nombre larguísimo de verdad")).toBe("un_nombre_larguisimo");
  });
  test("si no sale nada válido, vacío (la persona lo escribe)", () => {
    expect(suggestUsername("李")).toBe("");
    expect(suggestUsername("Al")).toBe("");
    expect(suggestUsername(undefined)).toBe("");
  });
});

describe("resetResponse", () => {
  test("responde lo mismo exista o no la cuenta; solo avisa si hay que esperar", () => {
    expect(resetResponse(null)).toBe("sent");
    expect(resetResponse({ status: 400 })).toBe("sent");
    expect(resetResponse({ status: 429 })).toBe("resend_too_soon");
  });
});
