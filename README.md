# Huellitas 🐾

App web real de acompañamiento post-adopción para primeros adoptantes de mascotas. Organiza los cuidados de tu mascota (vacunas, alimentación, calendario) y te conecta con una mentora humana vía chat.

Este proyecto es la versión funcional (React + Tailwind) de la idea prototipada originalmente en Figma, con un estilo visual propio (celeste, mostaza, crema y azul petróleo, con formas orgánicas) distinto al mockup original.

La app tiene **dos tipos de usuario**:

- **Adoptantes**: personas que adoptaron una mascota y quieren organizar sus cuidados.
- **Refugios / centros de adopción**: organizaciones que quieren hacer seguimiento post-adopción de las familias a las que les entregaron una mascota.

## Cómo funciona (instructivo in-app)

Desde la pantalla de entrada (`/`) o desde Ayuda hay un **instructivo paso a paso** (`/como-funciona`) con dos pestañas, una para adoptantes y otra para refugios, explicando el flujo completo de la app.

## Pantallas — Adoptante

- **Entrada** — elegí si sos adoptante o refugio
- **Onboarding** — bienvenida a la app
- **Registro** — creación de cuenta del adoptante (nombre, mascota, email)
- **Cuestionario** — define el nivel de experiencia del adoptante
- **Inicio** — resumen del día, próximos cuidados, acceso rápido
- **Calendario** — agenda mensual con los próximos cuidados
- **Ficha clínica** — vacunas, atenciones y alimentación de la mascota
- **Mentora** — chat en vivo con la mentora asignada
- **Ayuda** — preguntas frecuentes por categoría, con link al instructivo

## Pantallas — Refugio / centro de adopción

- **Registro de refugio** — creación de cuenta de la organización
- **Inicio del refugio** — panel con estadísticas (familias activas, en adaptación, con alertas)
- **Familias** — listado buscable y filtrable de familias adoptantes con estado de adaptación
- **Perfil** — datos de contacto de la organización

## Separación estricta entre perfiles

Cada sesión tiene **un único rol activo**: adoptante o refugio. Una vez que elegís uno (al registrarte o ingresar), la app bloquea por completo el acceso a las pantallas del otro perfil:

- Un **adoptante** no puede entrar al panel del refugio (ni a su registro, login o pantalla de elección de perfil): cualquier intento lo devuelve directo a su propio `Inicio`.
- Un **refugio** no puede entrar a las pantallas de adoptante (onboarding, registro, cuestionario, etc.): cualquier intento lo devuelve directo a su propio panel.
- Cada interfaz tiene su propia navegación (sidebar/tabs) y **ningún menú enlaza al otro perfil**.
- "Cerrar sesión" es la única forma de volver a la pantalla de elección de perfil y entrar con otro rol.

Esto se valida automáticamente con tests de navegación (Playwright) que intentan forzar la URL del otro perfil estando logueado, y confirman que la app redirige en los dos sentidos. Ver capturas de esta protección más abajo.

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

Estas capturas muestran una sesión activa intentando forzar la URL de la otra interfaz: en ambos casos la app bloquea el acceso y devuelve al usuario a su propia pantalla de inicio.

| Adoptante intentando entrar al refugio → queda en su Inicio | Refugio intentando entrar a la app de adoptante → queda en su panel |
|---|---|
| ![Bloqueo: adoptante no accede a refugio](docs/screenshots/19_bloqueo_adoptante_no_ve_refugio.png) | ![Bloqueo: refugio no accede a adoptante](docs/screenshots/20_bloqueo_refugio_no_ve_adoptante.png) |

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

## Próximos pasos

- Conectar a un backend real (autenticación, base de datos de mascotas y familias, chat persistente)
- Notificaciones push para recordatorios de cuidados y alertas del refugio
- Perfil de usuario y múltiples mascotas por familia
- Asignación real de mentoras desde el panel del refugio
- Mensajería directa entre refugio y familia adoptante
