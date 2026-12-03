const API_URL = "https://157.245.161.37/api";

/**
 * Helper centralizado para todas las peticiones fetch.
 * Maneja automáticamente JSON, respuestas 204 (DELETE) y el formato de errores de la API.
 */
async function request(endpoint, options = {}) {
  const config = { ...options };

  if (config.body && typeof config.body === "object") {
    config.headers = {
      "Content-Type": "application/json",
      ...config.headers,
    };
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${API_URL}${endpoint}`, config);

  // 204 No Conthttp://localhost:5173/ent (ej. DELETE post) no trae cuerpo JSON
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const details = data?.error?.details
      ?.map((d) => `${d.field}: ${d.issue}`)
      .join(" | ");

    const message = details
      ? `${data.error.message} (${details})`
      : data?.error?.message || `Error HTTP ${response.status}`;

    throw new Error(message);
  }

  return data;
}

// ==========================================
// 1. SUBFOROS (4 endpoints)
// ==========================================

export function getSubforums(filters = {}) {
  const params = new URLSearchParams();
  if (filters.page) params.append("page", filters.page);
  if (filters.limit) params.append("limit", filters.limit);
  if (filters.sortBy) params.append("sortBy", filters.sortBy);
  if (filters.order) params.append("order", filters.order);

  const query = params.toString();
  return request(`/subforums${query ? `?${query}` : ""}`);
}

export function createSubforum({ name, description }) {
  return request("/subforums", {
    method: "POST",
    body: { name, description },
  });
}

export function getSubforum(name) {
  return request(`/subforums/${encodeURIComponent(name)}`);
}

export function updateSubforumDescription(name, description) {
  return request(`/subforums/${encodeURIComponent(name)}`, {
    method: "PATCH",
    body: { description },
  });
}

// ==========================================
// 2. POSTS (5 endpoints)
// ==========================================

export function getPosts(subforumName, filters = {}) {
  const params = new URLSearchParams();
  if (filters.page) params.append("page", filters.page);
  if (filters.limit) params.append("limit", filters.limit);
  if (filters.afterDate) params.append("afterDate", filters.afterDate);
if (filters.beforeDate) params.append("beforeDate", filters.beforeDate);
if (filters.hasImage !== undefined && filters.hasImage !== "") {
    params.append("hasImage", filters.hasImage);
  }
  if (filters.sortBy) params.append("sortBy", filters.sortBy);
  if (filters.order) params.append("order", filters.order);

  const query = params.toString();
  return request(
    `/subforums/${encodeURIComponent(subforumName)}/posts${query ? `?${query}` : ""}`
  );
}

export function createPost(subforumName, { title, content, author, imageUrl }) {
  return request(`/subforums/${encodeURIComponent(subforumName)}/posts`, {
    method: "POST",
    body: {
      title,
      content,
      author,
      imageUrl: imageUrl?.trim() ? imageUrl.trim() : null,
    },
  });
}

export function getPost(subforumName, postId) {
  return request(
    `/subforums/${encodeURIComponent(subforumName)}/posts/${postId}`
  );
}

export function updatePost(subforumName, postId, changes) {
  const payload = {};
  if (changes.title !== undefined) payload.title = changes.title;
  if (changes.content !== undefined) payload.content = changes.content;
  if (changes.imageUrl !== undefined) {
    payload.imageUrl = changes.imageUrl?.trim() ? changes.imageUrl.trim() : null;
  }

  return request(
    `/subforums/${encodeURIComponent(subforumName)}/posts/${postId}`,
    {
      method: "PATCH",
      body: payload,
    }
  );
}

export function deletePost(subforumName, postId) {
  return request(
    `/subforums/${encodeURIComponent(subforumName)}/posts/${postId}`,
    {
      method: "DELETE",
    }
  );
}

// ==========================================
// 3. REACCIONES (2 endpoints)
// ==========================================

export function likePost(subforumName, postId) {
  return request(
    `/subforums/${encodeURIComponent(subforumName)}/posts/${postId}/like`,
    {
      method: "POST",
    }
  );
}

export function dislikePost(subforumName, postId) {
  return request(
    `/subforums/${encodeURIComponent(subforumName)}/posts/${postId}/dislike`,
    {
      method: "POST",
    }
  );
}

// ==========================================
// 4. COMENTARIOS (2 endpoints)
// ==========================================

export function getComments(subforumName, postId) {
  return request(
    `/subforums/${encodeURIComponent(subforumName)}/posts/${postId}/comments`
  );
}

export function createComment(subforumName, postId, { author, content }) {
  return request(
    `/subforums/${encodeURIComponent(subforumName)}/posts/${postId}/comments`,
    {
      method: "POST",
      body: { author, content },
    }
  );
}