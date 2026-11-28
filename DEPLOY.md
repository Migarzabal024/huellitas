# Cómo levantar Huellitas (GitHub + Supabase + Vercel)

Esta guía es para dejar la app corriendo de verdad, en un link real, sin instalar nada en tu computadora (todo se hace desde el navegador). Son tres piezas:

- **GitHub** → donde vive el código (ya lo tenés).
- **Supabase** → la base de datos real, el login y el storage de fotos.
- **Vercel** → el hosting que toma el código de GitHub y lo publica como sitio web.

Si en algún paso algo no coincide con lo que ves en pantalla (Supabase y Vercel cambian de vez en cuando su interfaz), fijate en el nombre de la sección/botón más parecido — la lógica es siempre la misma.

---

## Parte 1 — GitHub (el código)

No tenés que hacer nada especial acá más que tener el repo actualizado:

1. Entrá a tu repo en [github.com](https://github.com) y confirmá que la rama `main` tiene los últimos cambios (los que hicimos en esta conversación ya están pusheados).
2. Si en algún momento modificás algo vos mismo desde la web de GitHub (el editor de archivos de GitHub, por ejemplo), hacé el commit directo a `main` — Vercel se entera solo y redeploya (ver Parte 3).

No hace falta clonar el repo a tu computadora ni tener VS Code: Vercel se conecta directo a GitHub y compila el proyecto en la nube.

---

## Parte 2 — Supabase (backend real)

### 2.1. Crear el proyecto

1. Andá a [supabase.com](https://supabase.com) → creá una cuenta (podés entrar directo con GitHub) → **New project**.
2. Elegí organización, nombre (ej. `huellitas`), contraseña de la base (guardala en un lugar seguro) y una región cercana.
3. Esperá un par de minutos a que termine de crearse.

### 2.2. Correr el esquema de la base

1. Menú izquierdo → **SQL Editor** → **New query**.
2. Abrí [`supabase/schema.sql`](supabase/schema.sql) de este repo (lo podés ver directo en GitHub, botón "Raw" para copiar todo el texto limpio).
3. Pegá **todo** el contenido en el SQL Editor de Supabase y tocá **Run**.
4. Tiene que terminar en verde. Esto crea todas las tablas, la seguridad (RLS) y el bucket de fotos `mascota-fotos`.

> Si ya habías corrido una versión vieja del schema antes, puede que algunas políticas tiren error de "ya existe". Avisame con el mensaje exacto y te paso qué parte correr de nuevo.

### 2.3. Copiar las credenciales

1. Menú izquierdo → **Project Settings** (ícono de engranaje) → **API**.
2. Vas a necesitar dos valores para el paso de Vercel:
   - **Project URL** — algo como `https://xxxxx.supabase.co` (**sin** `/rest/v1/` al final).
   - **anon public key** — la clave pública (NO la `service_role`, esa es secreta y no va en el frontend).

### 2.4. Crear tu primera cuenta de super admin (a mano, una sola vez)

La primera cuenta de admin hay que cargarla manualmente; de ahí en adelante se invitan solas desde la app:

1. **Authentication → Users → Add user → Create new user.** Cargá tu email y una contraseña, tildá **"Auto confirm user"**.
2. Copiá el **User UID** que te generó.
3. **Table Editor → admins → Insert row**:
   - `auth_user_id`: el UID copiado
   - `name`: tu nombre
   - `email`: el mismo email
   - `role`: `Super admin`
   - `status`: `Activo`
4. Guardá.

### 2.5. (Opcional, para invitar admins nuevos solos) Desplegar la función `invite-admin`

Este es el único paso que sí necesita una terminal, porque las Edge Functions no se pueden subir desde la web de Supabase. Si por ahora no te interesa invitar admins automáticamente, podés saltear este punto — el alta manual de admins (paso 2.4) sigue funcionando igual.

1. Instalá la [Supabase CLI](https://supabase.com/docs/guides/cli) (`npm install -g supabase`, o con Homebrew en Mac: `brew install supabase/tap/supabase`).
2. `supabase login`
3. Desde la carpeta del repo clonado: `supabase link --project-ref <tu-project-ref>` (el ref está en la URL del dashboard de Supabase).
4. `supabase functions deploy invite-admin`
5. `supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<tu-service-role-key>` (esa key sale de **Project Settings → API → service_role** — nunca la pongas en Vercel ni en el `.env` del frontend).

---

## Parte 3 — Vercel (publicar el sitio)

1. Andá a [vercel.com](https://vercel.com) → **Continue with GitHub** (te conecta tu cuenta).
2. **Add New... → Project**.
3. Buscá tu repo `huellitas` → **Import**.
4. Vercel detecta solo que es un proyecto Vite (Build command `npm run build`, Output directory `dist`) — no hace falta tocar nada ahí.
5. Antes de deployar, abrí **Environment Variables** y cargá:
   - `VITE_SUPABASE_URL` → el Project URL que copiaste en el paso 2.3
   - `VITE_SUPABASE_ANON_KEY` → la anon public key del paso 2.3
6. **Deploy**. Esperá 1-2 minutos.
7. Te da un link tipo `huellitas-xxxx.vercel.app` — ese es el sitio real. Entrá desde ahí (celular o compu) para probar todo.

### Actualizar el sitio más adelante

No hay que repetir nada de esto: cada vez que se hace un push a `main` en GitHub (lo hago yo cuando seguimos trabajando, o vos si editás algo), Vercel redeploya solo con los cambios nuevos.

Si en algún momento cambiás las variables de entorno en Vercel (por ejemplo, si rotás la anon key en Supabase), hacelo en **Project → Settings → Environment Variables** y después **Redeploy** desde la pestaña Deployments.

---

## Cómo probar que quedó todo bien

1. Registrate como adoptante (`/bienvenida`) y como refugio (`/registro/refugio`) con emails reales.
2. Subí una foto de mascota desde el celular (cámara trasera) → revisá en Supabase, **Storage → mascota-fotos**, que apareció el archivo.
3. Mandá un mensaje en "Mentora" y en "Refugio" (mensajería directa) → revisá **Table Editor → messages** / **shelter_messages**.
4. Como refugio, entrá a "Familias" y asignale una mentora a un hogar → revisá que `households.mentor_id` cambió en el Table Editor.
5. Entrá como super admin (`/admin/ingresar`, la cuenta del paso 2.4) y, si desplegaste la función, probá invitar un admin nuevo desde "Equipo".

Si algo falla en cualquier paso, pasame el mensaje de error exacto (o una captura) y lo resolvemos.
