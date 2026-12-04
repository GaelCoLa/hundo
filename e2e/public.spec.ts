// Recorridos sin sesión por las partes públicas de Hundo. Usan la base de
// desarrollo con los datos de supabase/dev-seed-community.sql (jugadora
// ana_plays, que calificó Hades con 96).
import { expect, test } from "@playwright/test";

test("la portada carga con su titular", async ({ page }) => {
  await page.goto("/es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(/merece una nota/i);
});

test("buscar un juego y abrir su ficha", async ({ page }) => {
  await page.goto("/es/games");
  const search = page.getByRole("searchbox").or(page.getByRole("textbox")).first();
  await search.fill("zelda");
  await search.press("Enter");
  const firstResult = page.locator("main ul.stagger li a").first();
  await expect(firstResult).toBeVisible();
  await firstResult.click();
  await expect(page).toHaveURL(/\/es\/games\/[a-z0-9-]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("cambiar de idioma cambia el titular", async ({ page }) => {
  await page.goto("/es");
  // El texto del link es "en" (las mayúsculas son solo de CSS).
  await page.getByRole("navigation", { name: "Idioma" }).getByRole("link", { name: "en", exact: true }).click();
  await expect(page).toHaveURL(/\/en/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(/deserves a score/i);
});

test("filtrar la biblioteca dos veces seguidas no deja elementos invisibles", async ({ page }) => {
  // Regresión del 21/11/2026: al filtrar por segunda vez, los elementos quedaban con opacidad 0.
  await page.goto("/es/u/ana_plays");
  const library = page.locator("section[aria-labelledby=library]");
  // exact: la fila de Hades también dice "Obra maestra" (su categoría).
  await library.getByRole("link", { name: "Obra maestra", exact: true }).click();
  await expect(page).toHaveURL(/cat=masterpiece/);
  await expect(library.locator("li").first()).toBeVisible();
  await expect(library.locator("li").first()).toHaveCSS("opacity", "1");
  await library.getByRole("link", { name: "Todas", exact: true }).click();
  await expect(page).not.toHaveURL(/cat=/);
  await expect(library.locator("li").first()).toHaveCSS("opacity", "1");
});

test("el panel de moderación no existe para quien no es admin", async ({ page }) => {
  await page.goto("/es/admin");
  await expect(page.getByText("Página no encontrada")).toBeVisible();
});

test("el feed pide iniciar sesión", async ({ page }) => {
  await page.goto("/es/feed");
  await expect(page).toHaveURL(/\/es\/login\?next=%2Ffeed|\/es\/login\?next=\/feed/);
});

test("seguidores se abre en una ventana y se cierra con Escape", async ({ page }) => {
  await page.goto("/es/u/ana_plays");
  await page.getByRole("link", { name: /seguidor/i }).first().click();
  await expect(page).toHaveURL(/\/es\/u\/ana_plays\/followers/);
  const dialog = page.getByRole("dialog", { name: "Seguidores" });
  await expect(dialog).toBeVisible();
  // El perfil sigue detrás de la ventana.
  await expect(page.getByRole("heading", { name: /ana_plays/i }).first()).toBeAttached();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/es\/u\/ana_plays$/);
});

test("el link directo a seguidores muestra la página completa", async ({ page }) => {
  await page.goto("/es/u/ana_plays/followers");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Seguidores" })).toBeVisible();
});

test("la ventana de seguidores se puede abrir y cerrar dos veces seguidas", async ({ page }) => {
  // Regresión: al reabrirla quedaba abierta pero sin fondo ni Escape (Next guarda la página oculta).
  await page.goto("/es/u/ana_plays");
  const link = page.getByRole("link", { name: /seguidor/i }).first();
  const dialog = page.getByRole("dialog", { name: "Seguidores" });
  for (let i = 0; i < 2; i++) {
    await link.click();
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.evaluate((d) => d.matches(":modal"))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/es\/u\/ana_plays$/);
  }
  // El foco vuelve al link que abrió la ventana.
  await expect(link).toBeFocused();
});

test("en la página completa de seguidores, la pestaña Seguidos no abre una ventana", async ({ page }) => {
  await page.goto("/es/u/ana_plays/followers");
  await page.getByRole("link", { name: "Siguiendo" }).click();
  await expect(page).toHaveURL(/\/es\/u\/ana_plays\/following/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("después de cambiar de idioma no quedan links con el idioma repetido", async ({ page }) => {
  // Regresión: la página anterior quedaba oculta en memoria con links /en/en/...
  await page.goto("/es/u/ana_plays");
  await page.getByRole("navigation", { name: "Idioma" }).getByRole("link", { name: "en", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/u\/ana_plays$/);
  await expect(page.locator('a[href^="/en/en/"], a[href^="/es/en/"], a[href^="/en/es/"]')).toHaveCount(0);
});
