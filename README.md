# Huellitas 🐾

App web real de acompañamiento post-adopción para primeros adoptantes de mascotas. Organiza los cuidados de tu mascota (vacunas, alimentación, calendario) y te conecta con una mentora humana vía chat.

Este proyecto es la versión funcional (React + Tailwind) de la idea prototipada originalmente en Figma, con un estilo visual propio (celeste, mostaza, crema y azul petróleo, con formas orgánicas) distinto al mockup original.

## Pantallas

- **Onboarding** — bienvenida a la app
- **Cuestionario** — define el nivel de experiencia del adoptante
- **Inicio** — resumen del día, próximos cuidados, acceso rápido
- **Calendario** — agenda mensual con los próximos cuidados
- **Ficha clínica** — vacunas, atenciones y alimentación de la mascota
- **Mentora** — chat en vivo con la mentora asignada
- **Ayuda** — preguntas frecuentes por categoría

## Capturas de pantalla

Así se ve la app funcionando (capturas reales de la aplicación corriendo):

| Onboarding | Cuestionario | Inicio |
|---|---|---|
| ![Onboarding](docs/screenshots/01_onboarding.png) | ![Cuestionario](docs/screenshots/02_cuestionario.png) | ![Inicio](docs/screenshots/03_home.png) |

| Calendario | Ficha clínica | Mentora |
|---|---|---|
| ![Calendario](docs/screenshots/04_calendario.png) | ![Ficha clínica](docs/screenshots/05_ficha.png) | ![Mentora](docs/screenshots/06_mentora.png) |

| Ayuda (mobile) | Ayuda (desktop) |
|---|---|
| ![Ayuda mobile](docs/screenshots/07_ayuda.png) | ![Ayuda desktop](docs/screenshots/08_desktop_ayuda.png) |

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

- Conectar a un backend real (auth, base de datos de mascotas, chat persistente)
- Notificaciones push para recordatorios de cuidados
- Perfil de usuario y múltiples mascotas
