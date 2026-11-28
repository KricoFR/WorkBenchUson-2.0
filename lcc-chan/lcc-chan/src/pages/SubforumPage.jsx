import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Pencil,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import {
  getSubforum,
  updateSubforumDescription,
  getPosts,
  createPost,
} from "../services/api";
import { formatDate } from "../utils/formatDate";
import PostCard from "../components/PostCard";
import Pagination from "../components/Pagination";
import SubforumModal from "../components/SubforumModal";
import PostFormModal from "../components/PostFormModal";

export default function SubforumPage() {
  const { name } = useParams();

  const [subforum, setSubforum] = useState(null);
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filtros
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState("desc");
  const [hasImage, setHasImage] = useState("");
  const [afterDate, setAfterDate] = useState("");
  const [beforeDate, setBeforeDate] = useState("");

  // Modales
  const [isEditSubforumOpen, setIsEditSubforumOpen] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  const fetchSubforumData = useCallback(async () => {
    try {
      const data = await getSubforum(name);
      setSubforum(data);
    } catch (err) {
      setError(err.message);
    }
  }, [name]);

  const fetchPostsData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getPosts(name, {
        page,
        limit: 10,
        sortBy,
        order,
        hasImage,
        afterDate,
        beforeDate,
      });
      setPosts(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [name, page, sortBy, order, hasImage, afterDate, beforeDate]);

  useEffect(() => {
    fetchSubforumData();
  }, [fetchSubforumData]);

  useEffect(() => {
    fetchPostsData();
  }, [fetchPostsData]);

  async function handleUpdateDescription({ description }) {
    const updated = await updateSubforumDescription(name, description);
    setSubforum(updated);
  }

  async function handleCreatePost(postData) {
    await createPost(name, postData);
    setPage(1);
    await Promise.all([fetchPostsData(), fetchSubforumData()]);
  }

  function resetFilters() {
    setSortBy("date");
    setOrder("desc");
    setHasImage("");
    setAfterDate("");
    setBeforeDate("");
    setPage(1);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-indigo-400 mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a subforos
      </Link>

      {/* Encabezado del subforo */}
      {subforum && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-indigo-400">
                s/{subforum.name}
              </h1>
              <p className="mt-2 text-sm text-slate-300">
                {subforum.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
                <span>
                  <strong className="text-slate-200">{subforum.postCount}</strong>{" "}
                  posts
                </span>
                <span>Creado: {formatDate(subforum.createdAt)}</span>
                <span>
                  Última actividad: {formatDate(subforum.lastActivityAt)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsEditSubforumOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 transition"
              >
                <Pencil className="w-4 h-4" />
                Editar descripción
              </button>
              <button
                onClick={() => setIsCreatePostOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
              >
                <Plus className="w-4 h-4" />
                Nuevo post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barra de filtros */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
            Filtros y ordenamiento
          </span>
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpiar
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="date">Fecha</option>
            <option value="likes">Likes</option>
            <option value="dislikes">Dislikes</option>
            <option value="author">Autor (A–Z)</option>
            <option value="contentLength">Longitud</option>
          </select>

          <select
            value={order}
            onChange={(e) => {
              setOrder(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="desc">Descendente</option>
            <option value="asc">Ascendente</option>
          </select>

          <select
            value={hasImage}
            onChange={(e) => {
              setHasImage(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Todas las publicaciones</option>
            <option value="true">Solo con imagen</option>
            <option value="false">Solo sin imagen</option>
          </select>

          <input
            type="date"
            value={afterDate}
            onChange={(e) => {
              setAfterDate(e.target.value);
              setPage(1);
            }}
            title="Desde fecha"
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
          />

          <input
            type="date"
            value={beforeDate}
            onChange={(e) => {
              setBeforeDate(e.target.value);
              setPage(1);
            }}
            title="Hasta fecha"
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Lista de posts */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-xl border border-slate-800 bg-slate-900"
            />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-slate-400">
          No hay publicaciones que coincidan con estos filtros.
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} subforumName={name} />
            ))}
          </div>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      {/* Modales */}
      <SubforumModal
        key={subforum?.description}
        isOpen={isEditSubforumOpen}
        onClose={() => setIsEditSubforumOpen(false)}
        onSubmit={handleUpdateDescription}
        initialData={subforum}
      />

      <PostFormModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        onSubmit={handleCreatePost}
      />
    </div>
  );
}