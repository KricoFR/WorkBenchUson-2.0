import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  Pencil,
  Trash2,
  MessageSquare,
  Send,
  ImageOff,
} from "lucide-react";
import {
  getPost,
  updatePost,
  deletePost,
  likePost,
  dislikePost,
  getComments,
  createComment,
} from "../services/api";
import { formatDate } from "../utils/formatDate";
import PostFormModal from "../components/PostFormModal";

export default function PostDetailPage() {
  const { name, postId } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imgError, setImgError] = useState(false);

  // Estados de interacción
  const [reacting, setReacting] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Formulario de comentario
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentContent, setCommentContent] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState("");

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [postData, commentsData] = await Promise.all([
        getPost(name, postId),
        getComments(name, postId),
      ]);
      setPost(postData);
      setComments(commentsData);
      setImgError(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [name, postId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  async function handleReaction(type) {
    if (reacting || !post) return;
    setReacting(true);
    try {
      const res =
        type === "like"
          ? await likePost(name, post.id)
          : await dislikePost(name, post.id);
      setPost((prev) => ({
        ...prev,
        likes: res.likes,
        dislikes: res.dislikes,
      }));
    } catch (err) {
      console.error("Error al reaccionar:", err.message);
    } finally {
      setReacting(false);
    }
  }

  async function handleEditPost(changes) {
    const updated = await updatePost(name, post.id, changes);
    setPost(updated);
    setImgError(false);
  }

  async function handleDeletePost() {
    const confirmed = window.confirm(
      "¿Seguro que quieres eliminar esta publicación y todos sus comentarios? Esta acción no se puede deshacer."
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await deletePost(name, post.id);
      navigate(`/s/${name}`);
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  async function handleCreateComment(e) {
    e.preventDefault();
    setCommentError("");
    setSubmittingComment(true);

    try {
      const newComment = await createComment(name, post.id, {
        author: commentAuthor.trim(),
        content: commentContent.trim(),
      });
      setComments((prev) => [...prev, newComment]);
      setPost((prev) => ({ ...prev, commentCount: prev.commentCount + 1 }));
      setCommentAuthor("");
      setCommentContent("");
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setSubmittingComment(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 space-y-4">
        <div className="h-64 animate-pulse rounded-xl border border-slate-800 bg-slate-900" />
        <div className="h-32 animate-pulse rounded-xl border border-slate-800 bg-slate-900" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Link
          to={`/s/${name}`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-indigo-400 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a s/{name}
        </Link>
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-6 text-red-300">
          {error || "No se encontró la publicación."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to={`/s/${name}`}
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-indigo-400 mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a s/{name}
      </Link>

      {/* Tarjeta del post */}
      <article className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-indigo-400">{post.author}</span>
            <span>•</span>
            <span>Publicado: {formatDate(post.createdAt)}</span>
            {post.updatedAt !== post.createdAt && (
              <>
                <span>•</span>
                <span className="italic">
                  Editado: {formatDate(post.updatedAt)}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
            >
              <Pencil className="w-3.5 h-3.5" />
              Editar
            </button>
            <button
              onClick={handleDeletePost}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {deleting ? "Eliminando..." : "Eliminar"}
            </button>
          </div>
        </div>

        {/* 1. Título */}
        <h1 className="text-2xl font-bold text-slate-100">{post.title}</h1>

        {/* 2. Contenido */}
        <p className="mt-4 text-slate-300 whitespace-pre-line leading-relaxed">
          {post.content}
        </p>

        {/* 3. Imagen */}
        {post.imageUrl && (
          <div className="mt-6">
            {imgError ? (
              <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-500">
                <ImageOff className="w-4 h-4" />
                <span>No se pudo cargar la imagen externa.</span>
              </div>
            ) : (
              <img
                src={post.imageUrl}
                alt={post.title}
                onError={() => setImgError(true)}
                className="max-h-[32rem] w-auto rounded-lg border border-slate-800 object-contain bg-slate-950"
              />
            )}
          </div>
        )}

        {/* Reacciones */}
        <div className="mt-6 flex items-center gap-3 border-t border-slate-800 pt-4">
          <button
            onClick={() => handleReaction("like")}
            disabled={reacting}
            className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-emerald-600/20 hover:text-emerald-400 transition"
          >
            <ThumbsUp className="w-4 h-4" />
            {post.likes}
          </button>

          <button
            onClick={() => handleReaction("dislike")}
            disabled={reacting}
            className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-rose-600/20 hover:text-rose-400 transition"
          >
            <ThumbsDown className="w-4 h-4" />
            {post.dislikes}
          </button>

          <span className="ml-auto flex items-center gap-1.5 text-sm text-slate-400">
            <MessageSquare className="w-4 h-4" />
            {comments.length}{" "}
            {comments.length === 1 ? "comentario" : "comentarios"}
          </span>
        </div>
      </article>

      {/* Sección de comentarios */}
      <section className="space-y-6">
        <h2 className="text-lg font-bold text-slate-100">Comentarios</h2>

        {/* Formulario para comentar */}
        <form
          onSubmit={handleCreateComment}
          className="rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4"
        >
          {commentError && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
              {commentError}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Tu nombre
            </label>
            <input
              type="text"
              required
              maxLength={50}
              value={commentAuthor}
              onChange={(e) => setCommentAuthor(e.target.value)}
              placeholder="Anónimo / Tu apodo"
              className="w-full sm:w-72 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Comentario
            </label>
            <textarea
              required
              rows={3}
              maxLength={1500}
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              placeholder="Escribe tu respuesta..."
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submittingComment}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition"
            >
              <Send className="w-4 h-4" />
              {submittingComment ? "Publicando..." : "Comentar"}
            </button>
          </div>
        </form>

        {/* Lista de comentarios */}
        {comments.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            Aún no hay comentarios. ¡Sé el primero en opinar!
          </div>
        ) : (
          <div className="space-y-3">
            {comments.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-800 bg-slate-900/80 p-4"
              >
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                  <span className="font-semibold text-indigo-400">
                    {c.author}
                  </span>
                  <span>•</span>
                  <span>{formatDate(c.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-200 whitespace-pre-line">
                  {c.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <PostFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEditPost}
        initialData={post}
      />
    </div>
  );
}