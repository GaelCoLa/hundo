# Hundo

Every game you beat deserves a score. Hundo is a community site where players rate the games they finish from 1 to 100, with a review, hours played and finish date. The community score is computed so that no account weighs more than another and review bombing has little effect.

## Stack (y por qué)

| Pieza | Qué hace | Por qué |
|---|---|---|
| **Next.js** (App Router) + **React** + **TypeScript** | Páginas y "mini servidor" (route handlers, server actions) | El entorno de frontend más pedido hoy; el servidor propio guarda las claves de IGDB |
| **Tailwind CSS** | Estilos | Diseño consistente con tokens (colores, tipografías) definidos en un solo lugar |
| **next-intl** | Inglés y español | Rutas `/en` y `/es`, textos en archivos JSON |
| **Supabase** | Base de datos Postgres, usuarios, archivos | SQL real con seguridad por filas (RLS); plan gratuito generoso |
| **Vercel** | Hosting | Publica solo cada vez que se sube un cambio a GitHub |
| **Vitest** | Pruebas | Rápido y compatible con TypeScript sin configuración extra |
| **IGDB** (Twitch) | Datos y portadas de juegos | Mucho más completo y preciso que RAWG |

## Cómo correrlo en tu PC

```bash
npm install
cp .env.example .env.local   # y completar los valores
npm run dev                  # abre http://localhost:3000
npm test                     # pruebas unitarias (Vitest)
npm run test:e2e             # pruebas de punta a punta (Playwright, abre Chromium)
```

### Pruebas de punta a punta (Playwright)

Recorren la página como una persona: buscar, abrir una ficha, cambiar de idioma, filtrar un perfil. Usan `npm run dev` y la base de desarrollo con el seed `supabase/dev-seed-community.sql`. La primera vez hay que bajar el navegador: `npx playwright install chromium`.

## Base de datos

Los cambios de la base viven como archivos SQL en `supabase/migrations/` (una "migración" por cambio, en orden). Para aplicarlos (en PowerShell usá `npx.cmd`):

```bash
npx supabase db push --remote                          # hundo-dev (proyecto enlazado)
npx supabase db push --remote=emrebckwpeuzcneeqkkn     # hundo-prod
```

### Pruebas de la base de datos

Corren dentro de una transacción que se deshace al final (no dejan datos). Contra hundo-dev:

```bash
npx supabase db query --remote --yes --file supabase/tests/score.sql        # nota de la comunidad
npx supabase db query --remote --yes --file supabase/tests/ratings_rls.sql        # seguridad de calificaciones
npx supabase db query --remote --yes --file supabase/tests/community_rls.sql      # "útil", seguir y contadores
npx supabase db query --remote --yes --file supabase/tests/community_queries.sql  # rankings, destacados, jugadores
npx supabase db query --remote --yes --file supabase/tests/profile_edit.sql       # favoritos y carpeta de avatares
npx supabase db query --remote --yes --file supabase/tests/moderation.sql         # reportes y moderación (solo admin)
npx supabase db query --remote --yes --file supabase/tests/backlog.sql            # lista "Quiero jugar"
npx supabase db query --remote --yes --file supabase/tests/notifications.sql      # notificaciones
npx supabase db query --remote --yes --file supabase/tests/compatibility.sql      # compatibilidad entre jugadores
```

### Administradores

El panel `/admin` (reportes, ocultar reseñas, suspender cuentas) solo lo ven los perfiles con `is_admin = true`. Nadie puede ponérselo desde la página: se marca a mano en la base (en Supabase → SQL Editor del proyecto que corresponda):

```sql
update public.profiles set is_admin = true where username = 'el_usuario';
```

### Datos de prueba (solo desarrollo)

`supabase/dev-seed-community.sql` crea 3 jugadores de prueba con reseñas de Hades, votos "útil" y seguimientos, para ver las páginas de comunidad con contenido. **Nunca correrlo contra hundo-prod.**

```bash
npx supabase db query --remote --yes --file supabase/dev-seed-community.sql
```

Cada una termina mostrando `... tests passed`; si algo falla, Postgres corta con el mensaje de la verificación.

## Deploy

- El código vive en GitHub; **Vercel** publica solo cada vez que se sube un cambio a la rama `main`.
- Variables en Vercel (Settings → Environment Variables), todas de **hundo-prod**:
  - `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (públicas).
  - `SUPABASE_SECRET_KEY` (secreta: Supabase → Project Settings → API Keys → Secret keys). La usa el servidor para guardar los datos de los juegos de IGDB.
  - `IGDB_CLIENT_ID` y `IGDB_CLIENT_SECRET` (dev.twitch.tv → Applications → Hundo → Manage). La misma app de Twitch sirve para desarrollo y producción.
- Las variables secretas nunca llevan `NEXT_PUBLIC_`: ese prefijo las manda al navegador.
- **Región del servidor:** `vercel.json` → `"regions": ["gru1"]` (São Paulo), la misma zona que la base de Supabase (`sa-east-1`). Cada página hace varias consultas a la base; con el servidor en otro continente, cada una tardaría ~0,12 s más.
- **Mantener despierta la base:** en el plan gratis, Supabase pausa un proyecto tras 7 días sin actividad. `vercel.json` programa una visita diaria (12:00 UTC) a `/api/health`, que hace una consulta mínima (`ping`) y responde `{"ok":true}`. Se ve en Vercel → Settings → Cron Jobs.
- **Estadísticas de visitas:** `@vercel/analytics` está en el layout; se activan en Vercel → proyecto → Analytics → Enable (gratis en Hobby).
- **Base de desarrollo pausada:** si `hundo-dev` pasa 7 días sin uso, Supabase la pausa. Se reactiva desde el dashboard (proyecto hundo-dev → "Restore project"). Producción no se pausa (cron diario).
- **Recalcular notas:** `pg_cron` (dentro de Supabase) corre `refresh_all_game_stats()` todos los días a las 03:15 UTC, para que las cuentas que cumplen 3 días empiecen a contar. Se ve con `select * from cron.job`.
- En Supabase hundo-prod → Authentication → URL Configuration: *Site URL* = la URL de Vercel y en *Redirect URLs* `<url de Vercel>/**`.
- Emails de confirmación: SMTP propio (Brevo) en Authentication → Emails → SMTP Settings. El SMTP incluido en Supabase solo envía a miembros del equipo.
  - Servidor `smtp-relay.brevo.com`, puerto `587`, usuario = el *Login* de Brevo (Settings → SMTP y API).
  - ⚠️ **La clave SMTP `hundo-supabase` vence el 16/11/2027.** Antes de esa fecha: generar una nueva en Brevo y pegarla en Supabase hundo-prod → SMTP Settings → Password. Si vence, nadie nuevo puede registrarse (los emails dejan de salir sin mostrar error).
  - No activar "IP autorizadas" en Brevo: Supabase envía desde IPs que cambian.
- **Entrar con Google:** un cliente OAuth en Google Cloud (APIs & Services → Credentials → OAuth client ID → Web application) sirve para los dos proyectos.
  - *Authorized redirect URIs:* `https://emrebckwpeuzcneeqkkn.supabase.co/auth/v1/callback` (prod) y `https://gxfxclgkyncjwzlnpspd.supabase.co/auth/v1/callback` (dev).
  - En cada proyecto de Supabase → Authentication → Sign In / Providers → Google: activarlo y pegar el Client ID y el Client Secret.
  - *Redirect URLs* tiene que incluir `https://hundo-brown.vercel.app/**` en prod y `http://localhost:3000/**` en dev.
  - Quien entra con Google por primera vez recibe un usuario provisorio (`player_xxxxxxxx`) y `/welcome` le pide elegir el suyo.
- **Recuperar la contraseña:** `/forgot-password` manda el mail; el link abre `/reset-password`. Para que funcione aunque el mail se abra en otro dispositivo, en Supabase → Authentication → Emails → *Reset password*, el link del template conviene que sea:
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/es/reset-password`

## Documentación

- Diseño: [`docs/2026-11-16-hundo-design.md`](docs/2026-11-16-hundo-design.md)
- Maqueta aprobada: [`docs/mockups/mix-approved.html`](docs/mockups/mix-approved.html)
- Planes de construcción: [`docs/superpowers/plans/`](docs/superpowers/plans/)
