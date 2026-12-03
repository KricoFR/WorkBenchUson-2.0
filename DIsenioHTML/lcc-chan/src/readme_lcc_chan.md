# LCC-Chan (Frontend)

Aplicación web desarrollada en **React** como cliente frontend para el foro **LCC-Chan**. Permite explorar y crear subforos, publicar y administrar posts con contenido multimedia externo, filtrar y ordenar publicaciones, reaccionar con likes/dislikes y participar en hilos de comentarios.

## Tecnologías utilizadas

- **React + Vite** — Estructura base y servidor de desarrollo.
- **React Router (`react-router-dom`)** — Navegación entre vistas (SPA).
- **Tailwind CSS v4 (`@tailwindcss/vite`)** — Diseño responsivo en modo oscuro.
- **Lucide React (`lucide-react`)** — Íconos de la interfaz.

## Funcionalidades y cobertura de la API

El proyecto implementa los **13 endpoints** de la API REST (`https://157.245.161.37/api`):

| Recurso | Método | Endpoint | Funcionalidad en la app |
| :--- | :--- | :--- | :--- |
| **Subforos** | `GET` | `/subforums` | Listado paginado y ordenable por última actividad o cantidad de posts. |
| **Subforos** | `POST` | `/subforums` | Creación de subforos con validación de formato y manejo de conflictos (`409`). |
| **Subforos** | `GET` | `/subforums/:name` | Vista detallada e información del subforo. |
| **Subforos** | `PATCH` | `/subforums/:name` | Edición de la descripción del subforo. |
| **Posts** | `GET` | `/subforums/:name/posts` | Listado paginado con filtros (`afterDate`, `beforeDate`, `hasImage`) y ordenamiento (`date`, `likes`, `dislikes`, `author`, `contentLength`). |
| **Posts** | `POST` | `/subforums/:name/posts` | Publicación de nuevos posts con soporte opcional de URL externa. |
| **Posts** | `GET` | `/subforums/:name/posts/:postId` | Vista de detalle completa del post. |
| **Posts** | `PATCH` | `/subforums/:name/posts/:postId` | Edición parcial (`title`, `content`, `imageUrl`) respetando campos protegidos. |
| **Posts** | `DELETE` | `/subforums/:name/posts/:postId` | Eliminación de posts con confirmación y manejo de respuesta `204 No Content`. |
| **Reacciones** | `POST` | `/subforums/:name/posts/:postId/like` | Incremento de likes en tiempo real. |
| **Reacciones** | `POST` | `/subforums/:name/posts/:postId/dislike` | Incremento de dislikes en tiempo real. |
| **Comentarios** | `GET` | `/subforums/:name/posts/:postId/comments` | Consulta de comentarios en paralelo con el detalle del post. |
| **Comentarios** | `POST` | `/subforums/:name/posts/:postId/comments` | Publicación de nuevos comentarios. |

### Extras implementados
- **Soporte multimedia (`MediaPreview`):** Renderizado automático de imágenes externas (con manejo de errores `onError`) y detección de enlaces directos de video (`.mp4`, `.webm`, `.ogg`, `.mov`) mediante `<video controls>`.
- **Manejo centralizado de errores:** Extracción de mensajes y detalles de validación devueltos por el servidor (`400`, `404`, `409`, `500`).
- **Estados de carga:** Skeletons animados mientras responden las peticiones.

## Estructura del proyecto

```text
src/
├── components/
│   ├── MediaPreview.jsx    # Renderizado de imágenes y videos externos con fallback
│   ├── Navbar.jsx          # Barra de navegación superior
│   ├── Pagination.jsx      # Controles reutilizables de paginación
│   ├── PostCard.jsx        # Tarjeta de post (Título -> Texto -> Multimedia + reacciones)
│   ├── PostFormModal.jsx   # Modal reutilizable para crear y editar posts
│   └── SubforumModal.jsx   # Modal reutilizable para crear subforos y editar descripción
├── pages/
│   ├── HomePage.jsx        # Listado principal de subforos (/)
│   ├── SubforumPage.jsx    # Detalle de subforo, filtros y posts (/s/:name)
│   └── PostDetailPage.jsx  # Detalle de post, edición/borrado y comentarios (/s/:name/posts/:postId)
├── services/
│   └── api.js              # Capa centralizada de peticiones fetch a los 13 endpoints
├── utils/
│   └── formatDate.js       # Formateo de fechas ISO 8601 (UTC) a hora local
├── App.jsx                 # Configuración de rutas
├── index.css               # Importación de Tailwind CSS
└── main.jsx                # Punto de entrada de React
```

## Instalación y ejecución local

1. **Clonar el repositorio:**
   ```bash
   git clone <URL_DE_TU_REPOSITORIO>
   cd lcc-chan
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. Abrir en el navegador la dirección que indique Vite (normalmente `http://localhost:5173`).

> **Nota sobre certificado SSL del backend:** Si el navegador bloquea las peticiones al servidor por certificado autofirmado, abre primero `https://157.245.161.37/api/subforums` en una pestaña nueva, acepta la advertencia de seguridad (*Configuración avanzada → Continuar*) y recarga la aplicación.