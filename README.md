# Huellitas 🐾

App web real de acompañamiento post-adopción para primeros adoptantes de mascotas. Organiza los cuidados de tu mascota (vacunas, alimentación, calendario) y te conecta con una mentora humana vía chat.

Este proyecto es la versión funcional (React + Tailwind) de la idea prototipada originalmente en Figma, con un estilo visual propio (celeste, mostaza, crema y azul petróleo, con formas orgánicas) distinto al mockup original.

La app tiene **tres tipos de usuario**:

- **Adoptantes**: personas que adoptaron una mascota y quieren organizar sus cuidados.
- **Refugios / centros de adopción**: organizaciones que quieren hacer seguimiento post-adopción de las familias a las que les entregaron una mascota.
- **Admin / super admin**: equipo de Huellitas, con un panel propio para gestionar y editar todas las cuentas de la plataforma.

> ¿Querés dejar la app corriendo en un link real (GitHub + Supabase + Vercel), sin instalar nada en tu computadora? Seguí la guía paso a paso en [`DEPLOY.md`](DEPLOY.md).

## Usuarios de prueba

Para probar la app sin crear cuentas nuevas, podés usar estos accesos de ejemplo:

| Perfil | Dónde ingresar | Email | Contraseña | Qué vas a ver |
|---|---|---|---|---|
| Adoptante | `/ingresar` → "Soy adoptante" | cualquier email (ej. `cami@email.com`) | cualquiera | Hogar de ejemplo "Camila Suárez y Nicolás Ibarra" con 2 mascotas (Lola y Rocky) |
| Refugio | `/ingresar` → "Soy un refugio" | cualquier email | cualquiera | "Refugio Patitas Felices", con sus hogares adoptantes y mascotas en adopción |
| Admin · Super admin | `/admin/ingresar` | `admin@huellitas.app` | cualquiera | Acceso total: Equipo, Configuración, eliminar cuentas |
| Admin · Moderador | `/admin/ingresar` | `moderador@huellitas.app` | cualquiera | Puede editar/suspender/aprobar, pero no eliminar ni ver Equipo/Configuración |

> En esta versión (todavía sin backend) el login de adoptante y de refugio no valida contra una base de usuarios real: cualquier combinación de email/contraseña entra con la cuenta de ejemplo de arriba. El login de admin sí distingue el rol según el email usado. Si conectás el backend real (ver sección siguiente), esto cambia: ahí sí hace falta una cuenta real para entrar.

## Backend real (Supabase)

La app puede correr en dos modos, sin tocar código:

- **Modo demo** (por defecto, sin configurar nada): todo vive en memoria del navegador, se reinicia al recargar la página, y el login de adoptante/refugio acepta cualquier email/contraseña (ver "Usuarios de prueba" más arriba).
- **Modo real**, conectado a un proyecto de [Supabase](https://supabase.com) (Postgres + Auth + Storage + Realtime, gratis para empezar):
  - **Auth real**: alta y login con email/contraseña de verdad para adoptantes y refugios (Supabase Auth). El login de admin valida contra una cuenta real de la tabla `admins`.
  - **Base de datos real**: refugios, hogares, mascotas, fichas en adopción, admins y auditoría quedan en tablas Postgres (ver `supabase/schema.sql`), no en memoria. Los datos sobreviven a un refresh o a cerrar el navegador.
  - **Storage real de imágenes**: las fotos de mascotas (sacadas con la cámara del celular gracias a `capture="environment"` en los inputs, o subidas desde la galería) se guardan en un bucket de Supabase Storage y quedan accesibles por URL pública, en vez de como un archivo local del navegador.
  - **Chat persistente**: los mensajes con la mentora se guardan en la tabla `messages` y se sincronizan en vivo con Supabase Realtime (si el hogar abre la app en otro dispositivo, ve la misma conversación).
  - **Mentoras y mensajería directa persistentes**: qué mentora tiene asignada cada hogar (`households.mentor_id`) y el hilo de mensajería directa refugio↔familia (tabla `shelter_messages`, también con Realtime) quedan guardados igual que el resto — en modo demo, en cambio, viven solo en memoria de la sesión.
  - **Alta de admins en un paso**: desde "Equipo" se invita a un admin nuevo por email y queda ya vinculado a una cuenta de Supabase Auth, sin tener que crearla a mano (ver "Invitar admins automáticamente" más abajo).

### Cómo activarlo

1. Creá un proyecto gratuito en [supabase.com](https://supabase.com).
2. Abrí el **SQL Editor** del proyecto, pegá el contenido completo de [`supabase/schema.sql`](supabase/schema.sql) y ejecutalo. Esto crea todas las tablas, las políticas de seguridad (RLS) y el bucket de fotos.
3. En **Project settings → API**, copiá el **Project URL** y la **anon public key**.
4. Copiá `.env.example` a `.env` y completá:
   ```
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-anon-public-key
   ```
5. Reiniciá `npm run dev` (o volvé a buildear). La app detecta las variables y pasa automáticamente a modo real.

> Con el backend real conectado, las cuentas de ejemplo de la sección "Usuarios de prueba" ya no existen hasta que las crees vos mismo registrándote desde la app (`/bienvenida`, `/registro/refugio`) o cargándolas a mano en Supabase. La primera cuenta de admin (antes de tener ningún "Super admin" ya cargado para poder invitar al resto) hay que crearla como usuario de Supabase Auth a mano y luego insertar su fila correspondiente en la tabla `admins` con el mismo `auth_user_id` y `role = 'Super admin'`; de ahí en adelante, los siguientes admins se invitan desde "Equipo" (ver abajo).

### Invitar admins automáticamente

Crear una cuenta de Auth en nombre de otra persona requiere la *service role key* de Supabase, que nunca debe viajar al frontend (ver la nota de seguridad de más abajo). Por eso esto corre en una **Edge Function**, no en el navegador:

1. Instalá la [Supabase CLI](https://supabase.com/docs/guides/cli) y hacé login (`supabase login`).
2. Desde la carpeta del proyecto: `supabase link --project-ref <tu-project-ref>`.
3. Desplegá la función: `supabase functions deploy invite-admin`.
4. Cargá el secreto que la función necesita (la service role key, **no** la pongas nunca en `.env`): `supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<tu-service-role-key>`.

Con eso desplegado, un "Super admin" que carga un admin nuevo desde **Equipo** dispara el alta completa: se crea la cuenta de Auth (la persona recibe un email para elegir su contraseña) y la fila en `admins`, en un solo paso. Si la función todavía no está desplegada, la app cae automáticamente al alta manual de antes (la fila en `admins` sin cuenta de Auth vinculada) y lo avisa por consola.

## Modelo de datos

La app está modelada como una base de datos relacional real (hoy en memoria vía Context, pensada para mapear 1 a 1 a tablas de un backend futuro):

```
shelters (refugios)          1 ───< households (hogares adoptantes)
households (hogar adoptante) 1 ───< pets (mascotas)
```

- **Un refugio** tiene muchos **hogares adoptantes** (`household.shelterId`).
- **Un hogar adoptante** puede ser **una persona o una pareja** (`household.members`: 1 o 2 nombres) y puede tener **una o varias mascotas** (`pet.householdId`).
- Esto se cumple tanto para hogares que adoptaron de refugios distintos como para varios hogares dentro de un mismo refugio: nada asume "1 adoptante = 1 mascota" ni "1 refugio = 1 familia".

Este modelo impacta en toda la app:

- **Registro de adoptante**: tiene un checkbox "Adoptamos en pareja" (crea un hogar con 2 integrantes) y un selector del refugio de origen. Se puede seguir agregando mascotas al mismo hogar.
- **Inicio / Ficha clínica (adoptante)**: si el hogar tiene más de una mascota, aparece un selector de mascotas (tabs) y cada una tiene sus propias tareas y vacunas.
- **Calendario (adoptante)**: muestra la agenda combinada de todas las mascotas del hogar, etiquetando cada tarea con el nombre de la mascota cuando hay más de una.
- **Panel del refugio**: "Hogares adoptantes" (no "adoptantes" sueltos) muestra cada hogar con sus integrantes y la lista de mascotas que tiene, y las estadísticas (hogares, mascotas, alertas) se calculan recorriendo esa relación.
- **Panel de admin**: indicadores como "Hogares individuales", "Hogares en pareja" y "Hogares con 2+ mascotas", y cada refugio muestra sus hogares y mascotas calculados dinámicamente (join en memoria), no como contadores sueltos. Eliminar un hogar borra en cascada sus mascotas; eliminar un refugio borra en cascada sus hogares y mascotas.

## Modo claro / oscuro

Toda la app tiene **modo oscuro**, con la misma paleta de colores (celeste, mostaza, crema y azul petróleo) reversionada para fondos oscuros: el celeste y el azul petróleo se invierten para dar contraste sobre fondos oscuros, mientras que el coral y la mostaza se mantienen vívidos a propósito (son los acentos de marca) en ambos temas.

- El botón de sol/luna está disponible en los tres perfiles (sidebar de escritorio y header mobile) y también en la pantalla de Entrada, antes de elegir un perfil.
- La preferencia se guarda y persiste entre sesiones.
- Funciona igual para adoptantes, refugios y admin: cada pantalla, tarjeta y badge de estado se adapta sin perder legibilidad.

## Fotos de mascotas

- **El refugio** puede publicar fichas de **mascotas en adopción** (pantalla "Mascotas" del panel del refugio): sube una foto real desde su computadora, junto con nombre, especie, raza, edad, sexo y una descripción.
- **El adoptante** puede ver esas fotos en una nueva pantalla **"Adoptar"**, con buscador y filtro por especie, antes incluso de haber adoptado.
- Una vez que el adoptante registra su propia mascota, también puede subirle (o cambiarle) una foto real desde la Ficha clínica, y esa foto se usa en todas las tarjetas donde aparece la mascota (Inicio, selector de mascotas, Ficha clínica).
- Las mascotas de los datos de ejemplo (y las que todavía no tienen foto subida) muestran un avatar ilustrado generado automáticamente, para que nunca se vea un espacio vacío.

## Cómo funciona (instructivo in-app)

Desde la pantalla de entrada (`/`) o desde Ayuda hay un **instructivo paso a paso** (`/como-funciona`) con dos pestañas, una para adoptantes y otra para refugios, explicando el flujo completo de la app.

## Pantallas — Adoptante

- **Entrada** — elegí si sos adoptante o refugio
- **Onboarding** — bienvenida a la app
- **Registro** — creación de cuenta (nombre, pareja opcional, refugio de origen, primera mascota, email)
- **Cuestionario** — define el nivel de experiencia del adoptante
- **Inicio** — resumen del día, selector de mascota si el hogar tiene más de una, próximos cuidados
- **Calendario** — agenda mensual combinada de todas las mascotas del hogar
- **Ficha clínica** — vacunas, atenciones, alimentación y foto de la mascota seleccionada (se puede subir o cambiar)
- **Adoptar** — catálogo de mascotas en adopción publicadas por los refugios, con foto, descripción y buscador
- **Mentora** — chat en vivo con la mentora asignada
- **Ayuda** — preguntas frecuentes por categoría, con link al instructivo

## Pantallas — Refugio / centro de adopción

- **Registro de refugio** — creación de cuenta de la organización
- **Inicio del refugio** — estadísticas (hogares adoptantes, mascotas acompañadas, en adaptación, con alertas)
- **Familias** — listado buscable y filtrable de hogares adoptantes (personas o parejas), cada uno con sus mascotas
- **Mascotas en adopción** — publicar, editar y quitar fichas de animales en adopción, cada una con foto (subida desde el dispositivo) e información
- **Perfil** — datos de contacto de la organización y totales de hogares/mascotas

## Pantallas — Admin / super admin

Acceso desde un link discreto "Acceso administrador" al pie de la pantalla de Entrada (`/admin/ingresar`), separado del flujo de adoptantes y refugios.

- **Inicio (dashboard)** — indicadores generales de la plataforma: adoptantes totales, refugios totales, familias en seguimiento, alertas activas, activos/suspendidos/pendientes, y últimas altas de cada tipo de cuenta.
- **Adoptantes** — listado completo buscable y filtrable por estado, con acceso a editar cada cuenta.
- **Editar adoptante** — formulario para corregir datos (nombre, email, mascota, ciudad), suspender/reactivar la cuenta o eliminarla.
- **Refugios** — listado completo buscable y filtrable por estado (activo, pendiente de revisión, suspendido).
- **Editar refugio** — formulario para corregir datos, **aprobar** un refugio pendiente de revisión, suspender/reactivar o eliminar.
- **Configuración** — parámetros globales de la plataforma: verificación obligatoria de refugios nuevos, alertas automáticas de adaptación, permitir nuevos registros y modo mantenimiento. **Solo super admin.**
- **Equipo** — gestión de cuentas de administrador (super admin y moderadores): invitar, ascender/bajar de rol, suspender o eliminar. **Solo super admin.**
- **Auditoría** — historial de acciones administrativas (quién, qué y cuándo). Visible para super admin y moderador.

## Roles diferenciados dentro del panel de admin

El panel de administración ya no es un único rol plano: tiene **super admin** y **moderador**, con permisos distintos.

- **Super admin**: acceso total. Puede editar y **eliminar** hogares adoptantes y refugios, aprobar refugios pendientes, cambiar parámetros globales de la plataforma (`Configuración`) y gestionar el **equipo de administración** (`Equipo`): invitar nuevos admins, ascender/bajar de rol, suspender o eliminar cuentas de admin.
- **Moderador**: puede ver y editar hogares/refugios, suspender/reactivar y aprobar refugios, pero **no puede eliminar** cuentas ni entrar a `Equipo` o `Configuración` — esas pantallas están bloqueadas para su rol (si fuerza la URL, lo devuelve a su Inicio, igual que la separación entre adoptante/refugio/admin).
- Demo: `admin@huellitas.app` (super admin) y `moderador@huellitas.app` (moderador) en el login de admin, con cualquier contraseña.

## Historial de auditoría

Nueva pantalla **Auditoría** (visible para ambos roles de admin): registra automáticamente cada acción administrativa de la sesión — quién la hizo, qué rol tenía, qué hizo (editar, suspender, aprobar, eliminar, cambiar un parámetro, gestionar un admin) y cuándo. Es el primer paso hacia un historial real de cambios por cuenta.

## Convertir una mascota en adopción en un hogar adoptante

Cuando un refugio concreta una adopción, puede ir a **Mascotas → "🎉 Marcar como adoptada"** sobre la ficha de esa mascota y cargar los datos de la familia (una persona o pareja, email, ciudad). Eso crea automáticamente un **hogar adoptante nuevo** con esa mascota (conservando su foto e información) y la saca del catálogo público de "Mascotas en adopción", sin tener que cargar todo de nuevo a mano.

## Separación estricta entre perfiles

Cada sesión tiene **un único rol activo**: adoptante, refugio o admin. Una vez que elegís uno (al registrarte o ingresar), la app bloquea por completo el acceso a las pantallas de los otros dos perfiles:

- Un **adoptante** no puede entrar al panel del refugio ni al de admin (ni a sus registros, logins o la pantalla de elección de perfil): cualquier intento lo devuelve directo a su propio `Inicio`.
- Un **refugio** no puede entrar a las pantallas de adoptante ni a las de admin: cualquier intento lo devuelve directo a su propio panel.
- Un **admin** no puede entrar a las interfaces de adoptante ni de refugio: cualquier intento lo devuelve directo a su propio dashboard.
- Cada interfaz tiene su propia navegación (sidebar/tabs) y **ningún menú enlaza a los otros perfiles**.
- "Cerrar sesión" es la única forma de volver a la pantalla de elección de perfil y entrar con otro rol.

Esto se valida automáticamente con tests de navegación (Playwright) que intentan forzar la URL de los otros perfiles estando logueado, y confirman que la app redirige correctamente en los tres sentidos. Ver capturas de esta protección más abajo.

## Capturas de pantalla

### Flujo de entrada, instructivo y creación de cuenta

| Entrada (elegir perfil) | Instructivo · Adoptantes | Instructivo · Refugios |
|---|---|---|
| ![Entrada](docs/screenshots/09_entrada.png) | ![Instructivo adoptantes](docs/screenshots/10_como_funciona_adoptante.png) | ![Instructivo refugios](docs/screenshots/11_como_funciona_refugio.png) |

| Ingresar | Registro adoptante | Registro refugio |
|---|---|---|
| ![Login](docs/screenshots/12_login.png) | ![Registro adoptante](docs/screenshots/13_registro_adoptante.png) | ![Registro refugio](docs/screenshots/14_registro_refugio.png) |

### App de adoptante

| Onboarding | Cuestionario | Inicio |
|---|---|---|
| ![Onboarding](docs/screenshots/01_onboarding.png) | ![Cuestionario](docs/screenshots/02_cuestionario.png) | ![Inicio](docs/screenshots/03_home.png) |

| Calendario | Ficha clínica | Mentora |
|---|---|---|
| ![Calendario](docs/screenshots/04_calendario.png) | ![Ficha clínica](docs/screenshots/05_ficha.png) | ![Mentora](docs/screenshots/06_mentora.png) |

| Ayuda (mobile) | Ayuda (desktop) |
|---|---|
| ![Ayuda mobile](docs/screenshots/07_ayuda.png) | ![Ayuda desktop](docs/screenshots/08_desktop_ayuda.png) |

### Panel del refugio / centro de adopción

| Inicio del refugio | Familias | Perfil |
|---|---|---|
| ![Refugio inicio](docs/screenshots/15_refugio_inicio.png) | ![Refugio familias](docs/screenshots/16_refugio_familias.png) | ![Refugio perfil](docs/screenshots/17_refugio_perfil.png) |

| Panel del refugio (desktop) |
|---|
| ![Refugio desktop](docs/screenshots/18_refugio_desktop.png) |

### Separación de interfaces en acción

Estas capturas muestran una sesión activa intentando forzar la URL de otra interfaz: en todos los casos la app bloquea el acceso y devuelve al usuario a su propia pantalla de inicio.

| Adoptante intentando entrar al refugio → queda en su Inicio | Refugio intentando entrar a la app de adoptante → queda en su panel |
|---|---|
| ![Bloqueo: adoptante no accede a refugio](docs/screenshots/19_bloqueo_adoptante_no_ve_refugio.png) | ![Bloqueo: refugio no accede a adoptante](docs/screenshots/20_bloqueo_refugio_no_ve_adoptante.png) |

### Panel de administración

| Login de admin | Dashboard con indicadores | Listado de adoptantes |
|---|---|---|
| ![Admin login](docs/screenshots/21_admin_login.png) | ![Admin inicio](docs/screenshots/22_admin_inicio.png) | ![Admin adoptantes](docs/screenshots/23_admin_adoptantes.png) |

| Editar adoptante | Listado de refugios | Editar / aprobar refugio |
|---|---|---|
| ![Editar adoptante](docs/screenshots/24_admin_editar_adoptante.png) | ![Admin refugios](docs/screenshots/25_admin_refugios.png) | ![Editar refugio](docs/screenshots/26_admin_editar_refugio.png) |

| Parámetros de la plataforma | Admin no puede entrar al refugio | Dashboard (desktop) |
|---|---|---|
| ![Admin configuración](docs/screenshots/27_admin_configuracion.png) | ![Bloqueo admin](docs/screenshots/28_admin_bloqueo_cruzado.png) | ![Admin desktop](docs/screenshots/29_admin_desktop.png) |

### Modelo de datos en acción: hogares, parejas y varias mascotas

| Inicio con 2 mascotas (selector) | Ficha clínica por mascota | Calendario combinado |
|---|---|---|
| ![Home multi-mascota](docs/screenshots/30_home_multi_mascota.png) | ![Ficha multi-mascota](docs/screenshots/31_ficha_multi_mascota.png) | ![Calendario multi-mascota](docs/screenshots/32_calendario_multi_mascota.png) |

| Registro adoptando en pareja | Hogares del refugio (con sus mascotas) |
|---|---|
| ![Registro en pareja](docs/screenshots/33_registro_pareja.png) | ![Refugio hogares con mascotas](docs/screenshots/36_refugio_hogares_mascotas.png) |

| Indicadores relacionales del admin | Listado de hogares (admin) | Editar hogar (admin) |
|---|---|---|
| ![Admin indicadores relacionales](docs/screenshots/37_admin_indicadores_relacionales.png) | ![Admin lista de hogares](docs/screenshots/38_admin_hogares_lista.png) | ![Admin editar hogar](docs/screenshots/39_admin_editar_hogar.png) |

### Modo claro / oscuro y fotos de mascotas

| Entrada · claro | Entrada · oscuro |
|---|---|
| ![Entrada claro](docs/screenshots/40_entrada_light.png) | ![Entrada oscuro](docs/screenshots/41_entrada_dark.png) |

| Inicio adoptante · claro | Inicio adoptante · oscuro |
|---|---|
| ![Inicio claro](docs/screenshots/42_adoptante_home_light.png) | ![Inicio oscuro](docs/screenshots/43_adoptante_home_dark.png) |

| Catálogo "Adoptar" · claro | Catálogo "Adoptar" · oscuro |
|---|---|
| ![Adoptar claro](docs/screenshots/44_adoptar_light.png) | ![Adoptar oscuro](docs/screenshots/45_adoptar_dark.png) |

| Foto en Ficha clínica · claro | Foto en Ficha clínica · oscuro |
|---|---|
| ![Ficha foto claro](docs/screenshots/46_ficha_foto_light.png) | ![Ficha foto oscuro](docs/screenshots/47_ficha_foto_dark.png) |

| Refugio: Mascotas en adopción · claro | Publicando una mascota (foto subida) | Mascotas en adopción · oscuro |
|---|---|---|
| ![Refugio mascotas claro](docs/screenshots/48_refugio_mascotas_light.png) | ![Form publicar](docs/screenshots/49_refugio_publicar_form.png) | ![Refugio mascotas oscuro](docs/screenshots/50_refugio_mascotas_dark.png) |

| Admin · claro | Admin · oscuro | Admin hogares · oscuro |
|---|---|---|
| ![Admin claro](docs/screenshots/51_admin_home_light.png) | ![Admin oscuro](docs/screenshots/52_admin_home_dark.png) | ![Admin hogares oscuro](docs/screenshots/53_admin_adoptantes_dark.png) |

| Catálogo "Adoptar" desktop · claro | Catálogo "Adoptar" desktop · oscuro |
|---|---|
| ![Adoptar desktop claro](docs/screenshots/54_adoptar_desktop_light.png) | ![Adoptar desktop oscuro](docs/screenshots/55_adoptar_desktop_dark.png) |

### Roles de admin, auditoría y conversión de adopción

| Inicio (super admin) | Equipo de administración | Auditoría con un registro |
|---|---|---|
| ![Super admin inicio](docs/screenshots/56_admin_roles_superadmin_home.png) | ![Equipo](docs/screenshots/57_admin_equipo.png) | ![Auditoría](docs/screenshots/58_admin_auditoria.png) |

| Inicio (moderador, sin Equipo/Config) | Moderador no puede eliminar |
|---|---|
| ![Moderador inicio](docs/screenshots/59_admin_moderador_home.png) | ![Moderador sin eliminar](docs/screenshots/60_admin_moderador_sin_eliminar.png) |

| Refugio: marcar mascota como adoptada | Nuevo hogar creado desde la ficha |
|---|---|
| ![Convertir adopción](docs/screenshots/61_refugio_convertir_adopcion_form.png) | ![Nueva familia](docs/screenshots/62_refugio_nueva_familia_convertida.png) |

## Stack

- [Vite](https://vite.dev/) + [React](https://react.dev/)
- [React Router](https://reactrouter.com/) para la navegación entre pantallas
- [Tailwind CSS v4](https://tailwindcss.com/) para el diseño
- Estado en memoria vía Context API (sin backend por ahora)

## Desarrollo local

```bash
npm install
npm run dev
```

## Build de producción

```bash
npm run build
npm run preview
```

## Mentoras y mensajería

- El refugio asigna o cambia la mentora de cada hogar desde **Familias → (abrir un hogar) → Mentora asignada**. El adoptante ve en **Mentora** a la mentora que realmente le asignaron (o un estado "Sin asignar" si todavía no le pusieron ninguna), en vez de un nombre fijo.
- Además del chat con la mentora, el refugio tiene un canal separado de **mensajería directa** con cada hogar (mismo panel de "Familias"), y el adoptante lo ve en la pestaña **Refugio**. Son dos hilos distintos: uno es para dudas de cuidado con la mentora, el otro es la línea directa con el refugio.

## Notificaciones

- La campanita (arriba a la izquierda) muestra, para el adoptante, las tareas de cuidado pendientes de sus mascotas (vacunas, desparasitación, etc.), y para el refugio, los hogares marcados con alerta ("Requiere seguimiento").
- Desde la misma campanita se puede activar el permiso de notificaciones nativas del navegador; con el permiso otorgado, un mensaje nuevo del refugio también dispara una notificación del sistema.

## Próximos pasos

- ✅ Backend real (Supabase): auth, base de datos, storage de imágenes y chat persistente — ver sección "Backend real (Supabase)"
- ✅ Asignación real de mentoras desde el panel del refugio — ver sección "Mentoras y mensajería"
- ✅ Mensajería directa entre refugio y familia adoptante — ver sección "Mentoras y mensajería"
- ✅ Notificaciones de cuidados y alertas (campanita en la app + notificaciones nativas del navegador) — ver sección "Notificaciones"
- ✅ Dar de alta la cuenta de Supabase Auth del admin automáticamente al invitarlo desde "Equipo" — ver "Invitar admins automáticamente"
- ✅ Persistir en Supabase la asignación de mentora y la mensajería directa refugio↔familia (tablas `mentors` y `shelter_messages`, con Realtime) — ver sección "Backend real (Supabase)"
- ✅ Endurecer las políticas de seguridad (RLS) de Supabase para los permisos de moderador vs. super admin a nivel de base — ver "Roles diferenciados dentro del panel de admin"
