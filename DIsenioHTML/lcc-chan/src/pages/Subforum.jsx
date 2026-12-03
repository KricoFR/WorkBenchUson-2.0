import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getSubforum, editSubforum, getPosts, createPost, likePost, dislikePost } from "../api";

export default function Subforum() {
  const { name } = useParams();
  const [subforum, setSubforum] = useState(null);
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [error, setError] = useState("");

  // Filtros de posts
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState("desc");
  const [hasImage, setHasImage] = useState("");
  const [afterDate, setAfterDate] = useState("");
  const [beforeDate, setBeforeDate] = useState("");

  // Editar descripción
  const [editingDesc, setEditingDesc] = useState(false);
  const [newDesc, setNewDesc] = useState("");

  // Crear post
  const [showPostForm, setShowPostForm] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  async function cargarDatos() {
    try {
      setError("");
      const [sfData, postsRes] = await Promise.all([
        getSubforum(name),
        getPosts(name, { page, limit: 10, sortBy, order, hasImage, afterDate, beforeDate }),
      ]);
      setSubforum(sfData);
      setNewDesc(sfData.description);
      setPosts(postsRes.data);
      setPagination(postsRes.pagination);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, [name, page, sortBy, order, hasImage, afterDate, beforeDate]);

  async function handleEditarDesc(e) {
    e.preventDefault();
    try {
      const actualizado = await editSubforum(name, newDesc.trim());
      setSubforum(actualizado);
      setEditingDesc(false);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleCrearPost(e) {
    e.preventDefault();
    try {
      await createPost(name, {
        title: title.trim(),
        author: author.trim(),
        content: content.trim(),
        imageUrl: imageUrl.trim() || null,
      });
      setTitle("");
      setAuthor("");
      setContent("");
      setImageUrl("");
      setShowPostForm(false);
      setPage(1);
      cargarDatos();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleReaccion(postId, tipo) {
    const res = tipo === "like" ? await likePost(name, postId) : await dislikePost(name, postId);
    setPosts(posts.map((p) => (p.id === postId ? { ...p, likes: res.likes, dislikes: res.dislikes } : p)));
  }

  return (
    <div className="space-y-6">
      <Link to="/" className="text-sm text-slate-400 hover:text-indigo-400">
        ← Volver a subforos
      </Link>

      {/* Encabezado del subforo */}
      {subforum && (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-indigo-400">s/{subforum.name}</h1>
            <div className="flex gap-2">
              <button
                onClick={() => setEditingDesc(!editingDesc)}
                className="rounded bg-slate-800 px-3 py-1.5 text-xs hover:bg-slate-700"
              >
                Editar descripción
              </button>
              <button
                onClick={() => setShowPostForm(!showPostForm)}
                className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium hover:bg-indigo-500"
              >
                {showPostForm ? "Cancelar" : "+ Nuevo post"}
              </button>
            </div>
          </div>

          {editingDesc ? (
            <form onSubmit={handleEditarDesc} className="mt-3 flex gap-2">
              <input
                required
                maxLength={300}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="flex-1 rounded bg-slate-800 px-3 py-1.5 text-sm"
              />
              <button className="rounded bg-indigo-600 px-3 py-1.5 text-sm">Guardar</button>
            </form>
          ) : (
            <p className="mt-2 text-sm text-slate-300">{subforum.description}</p>
          )}
        </div>
      )}

      {/* Formulario para crear post */}
      {showPostForm && (
        <form onSubmit={handleCrearPost} className="space-y-3 rounded-lg border border-slate-800 bg-slate-900 p-4">
          <input
            required
            maxLength={150}
            placeholder="Título del post"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded bg-slate-800 px-3 py-2 text-sm"
          />
          <input
            required
            maxLength={50}
            placeholder="Tu nombre (autor)"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="w-full rounded bg-slate-800 px-3 py-2 text-sm"
          />
          <textarea
            required
            maxLength={5000}
            rows={4}
            placeholder="Contenido del post..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded bg-slate-800 px-3 py-2 text-sm"
          />
          <input
            type="url"
            placeholder="URL de imagen externa (opcional, http:// o https://)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full rounded bg-slate-800 px-3 py-2 text-sm"
          />
          <button className="rounded bg-indigo-600 px-4 py-1.5 text-sm hover:bg-indigo-500">
            Publicar
          </button>
        </form>
      )}

      {/* Filtros */}
      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-800 bg-slate-900 p-3 text-xs">
        <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }} className="rounded bg-slate-800 px-2 py-1.5">
          <option value="date">Fecha</option>
          <option value="likes">Likes</option>
          <option value="dislikes">Dislikes</option>
          <option value="author">Autor</option>
          <option value="contentLength">Longitud</option>
        </select>
        <select value={order} onChange={(e) => { setOrder(e.target.value); setPage(1); }} className="rounded bg-slate-800 px-2 py-1.5">
          <option value="desc">Descendente</option>
          <option value="asc">Ascendente</option>
        </select>
        <select value={hasImage} onChange={(e) => { setHasImage(e.target.value); setPage(1); }} className="rounded bg-slate-800 px-2 py-1.5">
          <option value="">Con y sin imagen</option>
          <option value="true">Solo con imagen</option>
          <option value="false">Solo sin imagen</option>
        </select>
        <input type="date" value={afterDate} onChange={(e) => { setAfterDate(e.target.value); setPage(1); }} className="rounded bg-slate-800 px-2 py-1.5" />
        <input type="date" value={beforeDate} onChange={(e) => { setBeforeDate(e.target.value); setPage(1); }} className="rounded bg-slate-800 px-2 py-1.5" />
      </div>

      {error && <p className="text-red-400">{error}</p>}

      {/* Lista de posts (Orden visual: Título -> Texto -> Imagen) */}
      <div className="space-y-4">
        {posts.map((post) => (
          <article key={post.id} className="rounded-lg border border-slate-800 bg-slate-900 p-4">
            <div className="text-xs text-slate-400">
              <strong className="text-indigo-400">{post.author}</strong> • {new Date(post.createdAt).toLocaleString()}
            </div>

            <Link to={`/s/${name}/posts/${post.id}`} className="mt-1 block text-lg font-bold hover:text-indigo-400">
              {post.title}
            </Link>

            <p className="mt-2 whitespace-pre-line text-sm text-slate-300">{post.content}</p>

            {post.imageUrl && (
              <img
                src={post.imageUrl}
                alt={post.title}
                onError={(e) => { e.target.style.display = "none"; }}
                className="mt-3 max-h-80 rounded border border-slate-800"
              />
            )}

            <div className="mt-3 flex items-center gap-3 border-t border-slate-800 pt-3 text-xs">
              <button onClick={() => handleReaccion(post.id, "like")} className="rounded bg-slate-800 px-2.5 py-1 hover:bg-slate-700">
                👍 {post.likes}
              </button>
              <button onClick={() => handleReaccion(post.id, "dislike")} className="rounded bg-slate-800 px-2.5 py-1 hover:bg-slate-700">
                👎 {post.dislikes}
              </button>
              <Link to={`/s/${name}/posts/${post.id}`} className="text-slate-400 hover:text-white">
                💬 {post.commentCount} comentarios
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Paginación */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
          <button disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="rounded bg-slate-800 px-3 py-1 disabled:opacity-40">
            Anterior
          </button>
          <span>Página {pagination.page} de {pagination.totalPages}</span>
          <button disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="rounded bg-slate-800 px-3 py-1 disabled:opacity-40">
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
