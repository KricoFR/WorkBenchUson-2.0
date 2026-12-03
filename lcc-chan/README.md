# LCC-Chan (Versión Simple)

Frontend minimalista y fácil de entender para el foro **LCC-Chan**, hecho con React, Vite y Tailwind CSS.

## Cómo ejecutarlo

```bash
npm install
npm run dev
```

## Estructura (solo 6 archivos en `src/`)

- `src/api.js` — Todas las llamadas `fetch` a los 13 endpoints de la API.
- `src/App.jsx` — Barra de navegación y rutas de la app.
- `src/pages/Home.jsx` — Lista de subforos, ordenamiento, paginación y crear subforo.
- `src/pages/Subforum.jsx` — Posts de un subforo, filtros, crear post y editar descripción.
- `src/pages/PostDetail.jsx` — Ver post, likes/dislikes, editar/eliminar post y comentarios.
- `src/index.css` — Importación de Tailwind CSS.
