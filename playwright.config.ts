// Configuración de Playwright: pruebas "de punta a punta" que abren la página en
// un navegador de verdad (Chromium) y hacen lo que haría una persona: buscar,
// hacer clic, cambiar de idioma... Corren contra el servidor de desarrollo
// (npm run dev) y la base de desarrollo, sin iniciar sesión.
//   npm run test:e2e
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  // En Windows el servidor de desarrollo compila cada página la primera vez:
  // de a una prueba por vez es más estable.
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm.cmd run dev",
    url: "http://localhost:3000/es",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
