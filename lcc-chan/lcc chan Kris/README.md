# lcc-chan

Foro web hecho con React, Vite y Tailwind.

Aquí se pueden crear y ver subforos (y editar su descripción), publicar, editar o borrar posts (con opción de imagen por URL), filtrarlos/ordenarlos, dar like o dislike y dejar comentarios.

## Requisitos

* Node.js

## Cómo correrlo

1. Instalar dependencias:

```bash
npm install
```

2. Correr el servidor de desarrollo:

```bash
npm run dev
```

3. Abrir en el navegador el link que salga en la consola (normalmente `http://localhost:5173`).

## Endpoints

Base URL: `https://Asignacion_en_Teams.png/api`

**Subforos**
* `GET /subforums` - listar subforos
* `POST /subforums` - crear subforo
* `GET /subforums/:name` - ver un subforo
* `PATCH /subforums/:name` - editar descripción del subforo

**Posts**
* `GET /subforums/:name/posts` - listar posts (con filtros y paginación)
* `POST /subforums/:name/posts` - crear post
* `GET /subforums/:name/posts/:id` - ver un post
* `PATCH /subforums/:name/posts/:id` - editar post
* `DELETE /subforums/:name/posts/:id` - eliminar post

**Reacciones**
* `POST /subforums/:name/posts/:id/like` - dar like
* `POST /subforums/:name/posts/:id/dislike` - dar dislike

**Comentarios**
* `GET /subforums/:name/posts/:id/comments` - ver comentarios de un post
* `POST /subforums/:name/posts/:id/comments` - agregar comentario

###### proyecto estudiantil hecho con fines educativos y con asistencia de agentes de IA