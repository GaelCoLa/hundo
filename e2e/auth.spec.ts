// Pantallas de cuenta (sin iniciar sesión de verdad): pestañas, ojito de la
// contraseña y el error con datos incorrectos. No usa datos reales.
import { expect, test } from "@playwright/test";

test("las pestañas llevan de iniciar sesión a registrarse", async ({ page }) => {
  await page.goto("/es/login");
  const tabs = page.getByRole("navigation", { name: "Iniciar sesión o registrarse" });
  await expect(tabs.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("aria-current", "page");
  await tabs.getByRole("link", { name: "Registrarse" }).click();
  await expect(page).toHaveURL(/\/es\/signup/);
  await expect(page.getByRole("textbox", { name: "Usuario" })).toBeVisible();
});

test("el ojito muestra y oculta la contraseña", async ({ page }) => {
  await page.goto("/es/login");
  const password = page.getByRole("textbox", { name: "Contraseña" }).or(page.locator("#field-password")).first();
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Mostrar contraseña" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Ocultar contraseña" }).click();
  await expect(password).toHaveAttribute("type", "password");
});

test("con datos incorrectos aparece el error", async ({ page }) => {
  await page.goto("/es/login");
  await page.getByRole("textbox", { name: "Email" }).fill("nadie@example.com");
  await page.locator("#field-password").fill("contrasena-falsa");
  await page.getByRole("button", { name: "Ingresar" }).click();
  // Dentro del formulario: Next tiene otro "alert" invisible (anuncia cambios de página).
  await expect(page.locator("form [role=alert]")).toBeVisible();
});

test("el botón de Google aparece en las dos pestañas", async ({ page }) => {
  for (const path of ["/es/login", "/es/signup"]) {
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
    await expect(page.getByText("o con tu mail")).toBeVisible();
  }
});

test("la bienvenida sin sesión lleva a iniciar sesión", async ({ page }) => {
  await page.goto("/es/welcome");
  await expect(page).toHaveURL(/\/es\/login/);
});

test("recuperar contraseña responde lo mismo aunque la cuenta no exista", async ({ page }) => {
  await page.goto("/es/login");
  await page.getByRole("link", { name: "¿Olvidaste tu contraseña?" }).click();
  await expect(page).toHaveURL(/\/es\/forgot-password/);
  await page.getByRole("textbox", { name: "Email" }).fill("nadie@example.com");
  await page.getByRole("button", { name: "Mandarme el link" }).click();
  await expect(page.getByText("Si existe una cuenta con ese mail")).toBeVisible();
});

test("la contraseña nueva sin el link del mail avisa que venció", async ({ page }) => {
  await page.goto("/es/reset-password");
  await expect(page.getByText("Este link venció")).toBeVisible();
  await expect(page.getByRole("link", { name: "Pedir otro link" })).toHaveAttribute("href", "/es/forgot-password");
});

test("un link de recuperación vencido vuelve a pedir otro", async ({ page }) => {
  await page.goto("/auth/confirm?code=codigo-falso&next=%2Fes%2Freset-password");
  await expect(page).toHaveURL(/\/es\/forgot-password\?expired=1/);
  await expect(page.locator("form [role=alert]")).toContainText("venció");
});

test("la política de privacidad se abre desde la tarjeta de cuenta", async ({ page }) => {
  await page.goto("/es/login");
  await page.getByRole("link", { name: "Privacidad" }).click();
  await expect(page).toHaveURL(/\/es\/privacy/);
  await expect(page.getByRole("heading", { name: "Si entrás con Google" })).toBeVisible();
});
