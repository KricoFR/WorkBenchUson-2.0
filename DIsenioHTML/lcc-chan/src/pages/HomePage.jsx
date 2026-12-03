import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus, MessageSquare, Clock, ArrowUpDown } from "lucide-react";
import { getSubforums, createSubforum } from "../services/api";
import { formatDate } from "../utils/formatDate";
import Pagination from "../components/Pagination";
import SubforumModal from "../components/SubforumModal";

export default function HomePage() {
  const [subforums, setSubforums] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filtros de consulta
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("lastActivity");
  const [order, setOrder] = useState("desc");

  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchSubforums = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getSubforums({ page, limit: 10, sortBy, order });
      setSubforums(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, order]);

  useEffect(() => {
    fetchSubforums();
  }, [fetchSubforums]);

  async function handleCreateSubforum(data) {
    await createSubforum(data);
    setPage(1);
    await fetchSubforums();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Subforos</h1>
          <p className="text-sm text-slate-400">
            Explora comunidades o crea un espacio nuevo en LCC-Chan.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
        >
          <Plus className="w-4 h-4" />
          Nuevo subforo
        </button>
      </div>

      {/* Barra de ordenamiento */}
      <div className="flex flex-wrap items-center gap-3 mb-6 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <ArrowUpDown className="w-4 h-4" />
          <span>Ordenar por:</span>
        </div>

        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
        >
          <option value="lastActivity">Última actividad</option>
          <option value="postCount">Cantidad de posts</option>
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
      </div>

      {/* Estados de carga y error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl border border-slate-800 bg-slate-900"
            />
          ))}
        </div>
      ) : subforums.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-slate-400">
          Aún no hay subforos creados. ¡Crea el primero!
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {subforums.map((sf) => (
              <Link
                key={sf.name}
                to={`/s/${sf.name}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-indigo-500/60 hover:bg-slate-800/80 transition"
              >
                <div>
                  <h2 className="text-lg font-bold text-indigo-400 group-hover:text-indigo-300">
                    s/{sf.name}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-300 line-clamp-2">
                    {sf.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {sf.postCount} {sf.postCount === 1 ? "post" : "posts"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDate(sf.lastActivityAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <SubforumModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateSubforum}
      />
    </div>
  );
}