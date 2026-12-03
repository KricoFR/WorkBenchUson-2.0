import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSubforums, createSubforum } from "../api";

export default function Home() {
  const [subforums, setSubforums] = useState([]);
  const [pagination, setPagination] = useState({});
  const [error, setError] = useState("");

  // Filtros
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("lastActivity");
  const [order, setOrder] = useState("desc");

  // Formulario para crear subforo
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function cargarSubforos() {
    try {
      setError("");
      const res = await getSubforums({ page, limit: 10, sortBy, order });
      setSubforums(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    cargarSubforos();
  }, [page, sortBy, order]);

  async function handleCrear(e) {
    e.preventDefault();
    try {
      await createSubforum({ name: name.trim().toLowerCase(), description: description.trim() });
      setName("");
      setDescription("");
      setShowForm(false);
      setPage(1);
      cargarSubforos();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Subforos</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500"
        >
          {showForm ? "Cancelar" : "+ Nuevo subforo"}
        </button>
      </div>

      {/* Formulario desplegable para crear subforo */}
      {showForm && (
        <form onSubmit={handleCrear} className="space-y-3 rounded-lg border border-slate-800 bg-slate-900 p-4">
          <input
            required
            minLength={3}
            maxLength={40}
            pattern="[a-z0-9\-]+"
            placeholder="Nombre (ej: programacion-web)"
            value={name}
            onChange={(e) => setName(e.target.value.toLowerCase())}
            className="w-full rounded bg-slate-800 px-3 py-2 text-sm"
          />
          <textarea
            required
            maxLength={300}
            rows={2}
            placeholder="Descripción del subforo..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded bg-slate-800 px-3 py-2 text-sm"
          />
          <button className="rounded bg-indigo-600 px-4 py-1.5 text-sm hover:bg-indigo-500">
            Crear subforo
          </button>
        </form>
      )}

      {/* Ordenamiento */}
      <div className="flex gap-3 text-sm">
        <select
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
          className="rounded bg-slate-800 px-3 py-1.5"
        >
          <option value="lastActivity">Última actividad</option>
          <option value="postCount">Cantidad de posts</option>
        </select>
        <select
          value={order}
          onChange={(e) => { setOrder(e.target.value); setPage(1); }}
          className="rounded bg-slate-800 px-3 py-1.5"
        >
          <option value="desc">Descendente</option>
          <option value="asc">Ascendente</option>
        </select>
      </div>

      {error && <p className="text-red-400">{error}</p>}

      {/* Lista de subforos */}
      <div className="grid gap-3">
        {subforums.map((sf) => (
          <Link
            key={sf.name}
            to={`/s/${sf.name}`}
            className="block rounded-lg border border-slate-800 bg-slate-900 p-4 hover:border-indigo-500"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-indigo-400">s/{sf.name}</h2>
              <span className="text-xs text-slate-400">{sf.postCount} posts</span>
            </div>
            <p className="mt-1 text-sm text-slate-300">{sf.description}</p>
            <p className="mt-2 text-xs text-slate-500">
              Última actividad: {new Date(sf.lastActivityAt).toLocaleString()}
            </p>
          </Link>
        ))}
      </div>

      {/* Paginación */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
          <button
            disabled={!pagination.hasPrev}
            onClick={() => setPage(page - 1)}
            className="rounded bg-slate-800 px-3 py-1 disabled:opacity-40"
          >
            Anterior
          </button>
          <span>Página {pagination.page} de {pagination.totalPages}</span>
          <button
            disabled={!pagination.hasNext}
            onClick={() => setPage(page + 1)}
            className="rounded bg-slate-800 px-3 py-1 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
