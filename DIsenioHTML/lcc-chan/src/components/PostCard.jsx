import { useState } from "react";
import { Link } from "react-router-dom";
import { ThumbsUp, ThumbsDown, MessageSquare, ImageOff } from "lucide-react";
import { likePost, dislikePost } from "../services/api";
import { formatDate } from "../utils/formatDate";

export default function PostCard({ post, subforumName }) {
  const [likes, setLikes] = useState(post.likes);
  const [dislikes, setDislikes] = useState(post.dislikes);
  const [reacting, setReacting] = useState(false);
  const [imgError, setImgError] = useState(false);

  async function handleReaction(type) {
    if (reacting) return;
    setReacting(true);
    try {
      const res =
        type === "like"
          ? await likePost(subforumName, post.id)
          : await dislikePost(subforumName, post.id);
      setLikes(res.likes);
      setDislikes(res.dislikes);
    } catch (err) {
      console.error("Error al reaccionar:", err.message);
    } finally {
      setReacting(false);
    }
  }

  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-slate-700 transition">
      {/* Meta: autor y fecha */}
      <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
        <span className="font-semibold text-indigo-400">{post.author}</span>
        <span>•</span>
        <span>{formatDate(post.createdAt)}</span>
      </div>

      {/* 1. Título */}
      <Link to={`/s/${subforumName}/posts/${post.id}`} className="block group">
        <h3 className="text-lg font-bold text-slate-100 group-hover:text-indigo-400 transition">
          {post.title}
        </h3>
      </Link>

      {/* 2. Contenido en texto */}
      <p className="mt-2 text-sm text-slate-300 whitespace-pre-line line-clamp-4">
        {post.content}
      </p>

      {/* 3. Imagen (si existe) */}
      {post.imageUrl && (
        <div className="mt-4">
          {imgError ? (
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-500">
              <ImageOff className="w-4 h-4" />
              <span>No se pudo cargar la imagen externa.</span>
            </div>
          ) : (
            <Link to={`/s/${subforumName}/posts/${post.id}`}>
              <img
                src={post.imageUrl}
                alt={post.title}
                onError={() => setImgError(true)}
                className="max-h-96 w-auto rounded-lg border border-slate-800 object-contain bg-slate-950"
              />
            </Link>
          )}
        </div>
      )}

      {/* Barra de acciones */}
      <div className="mt-4 flex items-center gap-3 border-t border-slate-800 pt-3">
        <button
          onClick={() => handleReaction("like")}
          disabled={reacting}
          className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-emerald-600/20 hover:text-emerald-400 transition"
        >
          <ThumbsUp className="w-3.5 h-3.5" />
          {likes}
        </button>

        <button
          onClick={() => handleReaction("dislike")}
          disabled={reacting}
          className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-rose-600/20 hover:text-rose-400 transition"
        >
          <ThumbsDown className="w-3.5 h-3.5" />
          {dislikes}
        </button>

        <Link
          to={`/s/${subforumName}/posts/${post.id}`}
          className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 transition"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          {post.commentCount}{" "}
          {post.commentCount === 1 ? "comentario" : "comentarios"}
        </Link>
      </div>
    </article>
  );
}