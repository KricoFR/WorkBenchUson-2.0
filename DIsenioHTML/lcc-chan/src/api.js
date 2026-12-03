// URL base del servidor
const API_URL = "https://157.245.161.37/api";

// Función auxiliar para hacer peticiones fetch sin repetir código
async function api(ruta, { method = "GET", body } = {}) {
  const res = await fetch(`${API_URL}${ruta}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  // DELETE devuelve 204 (sin contenido JSON)
  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || "Error en la petición");
  }
  return data;
}

// Convierte un objeto de filtros a query string (?page=1&sortBy=date...)
function toQuery(filtros = {}) {
  const params = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== "" && valor !== undefined && valor !== null) {
      params.append(clave, valor);
    }
  }
  const str = params.toString();
  return str ? `?${str}` : "";
}

// --- SUBFOROS ---
export const getSubforums = (filtros) => api(`/subforums${toQuery(filtros)}`);
export const createSubforum = (body) => api("/subforums", { method: "POST", body });
export const getSubforum = (name) => api(`/subforums/${name}`);
export const editSubforum = (name, description) =>
  api(`/subforums/${name}`, { method: "PATCH", body: { description } });

// --- POSTS ---
export const getPosts = (name, filtros) => api(`/subforums/${name}/posts${toQuery(filtros)}`);
export const createPost = (name, body) => api(`/subforums/${name}/posts`, { method: "POST", body });
export const getPost = (name, id) => api(`/subforums/${name}/posts/${id}`);
export const editPost = (name, id, body) =>
  api(`/subforums/${name}/posts/${id}`, { method: "PATCH", body });
export const deletePost = (name, id) =>
  api(`/subforums/${name}/posts/${id}`, { method: "DELETE" });

// --- REACCIONES ---
export const likePost = (name, id) => api(`/subforums/${name}/posts/${id}/like`, { method: "POST" });
export const dislikePost = (name, id) =>
  api(`/subforums/${name}/posts/${id}/dislike`, { method: "POST" });

// --- COMENTARIOS ---
export const getComments = (name, id) => api(`/subforums/${name}/posts/${id}/comments`);
export const createComment = (name, id, body) =>
  api(`/subforums/${name}/posts/${id}/comments`, { method: "POST", body });
