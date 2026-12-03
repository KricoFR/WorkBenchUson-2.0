import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getPost, editPost, deletePost, likePost, dislikePost, getComments, createComment } from "../api";

export default function PostDetail() {
  const { name, postId } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState("");

  // Edición del post
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // Nuevo comentario
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentContent, setCommentContent] = useState("");

  async function cargarDetalle() {
    try {
      setError("");
      const [postData, commentsData] = await Promise.all([
        getPost(name, postId),
        getComments(name, postId),
      ]);
      setPost(postData);
      setComments(commentsData);
      setTitle(postData.title);
      setContent(postData.content);
      setImageUrl(postData.imageUrl || "");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargarDetalle();
  }, [name, postId]);

  async function handleReaccion(tipo) {
    const res = tipo === "like" ? await likePost(name, postId) : await dislikePost(name, postId);
    setPost({ ...post, likes: res.likes, dislikes: res.dislikes });
  }

  async function handleEditar(e) {
    e.preventDefault();
    try {
      const actualizado = await editPost(name, postId, {
        title: title.trim(),
        content: content.trim(),
        imageUrl: imageUrl.trim() || null,
      });
      setPost(actualizado);
      setEditing(false);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleEliminar() {
    if (!confirm("¿Seguro que quieres eliminar este post y sus comentarios?")) return;
    try {
      await deletePost(name, postId);
      navigate(`/s/${name}`);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleComentar(e) {
    e.preventDefault();
    try {
      const nuevo = await createComment(name, postId, {
        author: commentAuthor.trim(),
        content: commentContent.trim(),
      });
      setComments([...comments, nuevo]);
      setCommentAuthor("");
      setCommentContent("");
    } catch (err) {
      alert(err.message);
    }
  }

  if (error) return <p className="text-red-400">{error}</p>;
  if (!post) return <p className="text-slate-400">Cargando...</p>;

  return (
    <div className="space-y-6">
      <Link to={`/s/${name}`} className="text-sm text-slate-400 hover:text-indigo-400">
        ← Volver a s/{name}
      </Link>

      {/* Post principal */}
      <article className="rounded-lg border border-slate-800 bg-slate-900 p-5">
        {editing ? (
          <form onSubmit={handleEditar} className="space-y-3">
            <input required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded bg-slate-800 px-3 py-2 text-sm" />
            <textarea required maxLength={5000} rows={5} value={content} onChange={(e) => setContent(e.target.value)} className="w-full rounded bg-slate-800 px-3 py-2 text-sm" />
            <input type="url" placeholder="URL de imagen (opcional)" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full rounded bg-slate-800 px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <button className="rounded bg-indigo-600 px-4 py-1.5 text-sm">Guardar</button>
              <button type="button" onClick={() => setEditing(false)} className="rounded bg-slate-800 px-4 py-1.5 text-sm">Cancelar</button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                <strong className="text-indigo-400">{post.author}</strong> • {new Date(post.createdAt).toLocaleString()}
              </span>
              <div className="flex gap-2">
                <button onClick={() => setEditing(true)} className="rounded bg-slate-800 px-2.5 py-1 hover:bg-slate-700">Editar</button>
                <button onClick={handleEliminar} className="rounded bg-red-900/60 px-2.5 py-1 text-red-200 hover:bg-red-800">Eliminar</button>
              </div>
            </div>

            <h1 className="mt-2 text-2xl font-bold">{post.title}</h1>
            <p className="mt-3 whitespace-pre-line text-slate-300">{post.content}</p>

            {post.imageUrl && (
              <img
                src={post.imageUrl}
                alt={post.title}
                onError={(e) => { e.target.style.display = "none"; }}
                className="mt-4 max-h-96 rounded border border-slate-800"
              />
            )}

            <div className="mt-4 flex gap-3 border-t border-slate-800 pt-3 text-sm">
              <button onClick={() => handleReaccion("like")} className="rounded bg-slate-800 px-3 py-1 hover:bg-slate-700">
                👍 {post.likes}
              </button>
              <button onClick={() => handleReaccion("dislike")} className="rounded bg-slate-800 px-3 py-1 hover:bg-slate-700">
                👎 {post.dislikes}
              </button>
            </div>
          </>
        )}
      </article>

      {/* Sección de comentarios */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold">Comentarios ({comments.length})</h2>

        <form onSubmit={handleComentar} className="space-y-2 rounded-lg border border-slate-800 bg-slate-900 p-4">
          <input
            required
            maxLength={50}
            placeholder="Tu nombre"
            value={commentAuthor}
            onChange={(e) => setCommentAuthor(e.target.value)}
            className="w-full rounded bg-slate-800 px-3 py-2 text-sm"
          />
          <textarea
            required
            maxLength={1500}
            rows={2}
            placeholder="Escribe un comentario..."
            value={commentContent}
            onChange={(e) => setCommentContent(e.target.value)}
            className="w-full rounded bg-slate-800 px-3 py-2 text-sm"
          />
          <button className="rounded bg-indigo-600 px-4 py-1.5 text-sm hover:bg-indigo-500">
            Comentar
          </button>
        </form>

        <div className="space-y-2">
          {comments.map((c) => (
            <div key={c.id} className="rounded-lg border border-slate-800 bg-slate-900 p-3">
              <div className="text-xs text-slate-400">
                <strong className="text-indigo-400">{c.author}</strong> • {new Date(c.createdAt).toLocaleString()}
              </div>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-200">{c.content}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
