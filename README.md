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
