import {
  clearAuthTokens,
  getRefreshToken,
  getToken,
  saveAuthTokens,
} from "./token"

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api/v1"

const REFRESH_PATH = "/auth/refresh"

let refreshPromise = null
let onAuthFailure = null

export function setAuthFailureHandler(handler) {
  onAuthFailure = handler
}

function buildUrl(path) {
  if (path.startsWith("http")) return path
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`
}

async function parseBody(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function toApiError(response, data) {
  const message =
    data?.message || data?.error || "Не удалось выполнить запрос"
  const error = new Error(message)
  error.status = response.status
  error.data = data
  return error
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return null

  if (!refreshPromise) {
    refreshPromise = fetch(buildUrl(REFRESH_PATH), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (response) => {
        const data = await parseBody(response)
        if (!response.ok || !data?.accessToken) {
          throw toApiError(response, data)
        }
        saveAuthTokens({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        })
        return data.accessToken
      })
      .catch((err) => {
        clearAuthTokens()
        if (typeof onAuthFailure === "function") onAuthFailure()
        throw err
      })
      .finally(() => {
        refreshPromise = null
      })
  }

  try {
    return await refreshPromise
  } catch {
    return null
  }
}

async function performFetch(path, options, token) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return fetch(buildUrl(path), { ...options, headers })
}

export async function apiFetch(path, options = {}) {
  const token = getToken()
  let response = await performFetch(path, options, token)

  if (
    response.status === 401 &&
    !options._isRetry &&
    !path.startsWith(REFRESH_PATH) &&
    getRefreshToken()
  ) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      response = await performFetch(
        path,
        { ...options, _isRetry: true },
        newToken
      )
    }
  }

  const data = await parseBody(response)

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthTokens()
      if (typeof onAuthFailure === "function") onAuthFailure()
    }
    throw toApiError(response, data)
  }

  return data
}

function get(path, options = {}) {
  return apiFetch(path, { ...options, method: "GET" })
}

function post(path, body, options = {}) {
  return apiFetch(path, {
    ...options,
    method: "POST",
    body: JSON.stringify(body),
  })
}

function patch(path, body, options = {}) {
  return apiFetch(path, {
    ...options,
    method: "PATCH",
    body: JSON.stringify(body),
  })
}

function del(path, options = {}) {
  return apiFetch(path, { ...options, method: "DELETE" })
}

export function normalizeProduct(product) {
  if (!product) return product

  const specs = product.specs || {}
  const imageSrc = product.image?.url || ""
  const tags = Array.isArray(product.tags)
    ? product.tags.map((tag) => {
        if (typeof tag === "string") return { id: tag, name: tag }
        return {
          id: tag.id || tag._id,
          name: tag.name || "",
          slug: tag.slug || "",
          color: tag.color || "#eb2d66",
        }
      })
    : []

  return {
    ...product,
    img: imageSrc,
    tags,
    option: specs.option || product.option || [],
    corpus: specs.corpus || product.corpus || "",
    size: specs.size || product.size || "",
    battery: specs.battery || product.battery || "",
    tips: specs.tips || product.tips || "",
    sellerId: product.seller?.id || product.sellerId,
  }
}

export const authApi = {
  async login(credentials) {
    const response = await post("/auth/login", credentials)
    saveAuthTokens({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    })
    return response
  },
  register(credentials) {
    return post("/auth/register", credentials)
  },
  me() {
    return get("/auth/me")
  },
  logout() {
    clearAuthTokens()
  },
}

export const usersApi = {
  me() {
    return get("/users/me")
  },
  updateMe(profile) {
    return patch("/users/me", profile)
  },
  updateAvatar(avatar) {
    return patch("/users/me/avatar", { avatar })
  },
  changePassword({ currentPassword, newPassword }) {
    return patch("/users/me/password", { currentPassword, newPassword })
  },
}

export const productsApi = {
  async getAll(params = {}) {
    const search = new URLSearchParams(params)
    const suffix = search.toString() ? `?${search.toString()}` : ""
    const response = await get(`/products${suffix}`)
    return {
      ...response,
      data: (response.data || []).map(normalizeProduct),
    }
  },
  async getById(id) {
    const response = await get(`/products/${id}`)
    return { ...response, data: normalizeProduct(response.data) }
  },
  create(product) {
    return post("/products", product)
  },
  update(id, product) {
    return patch(`/products/${id}`, product)
  },
  remove(id) {
    return del(`/products/${id}`)
  },
  updateImages(id, body) {
    return patch(`/products/${id}/images`, body)
  },
}

export const reviewsApi = {
  getAll(params = {}) {
    const search = new URLSearchParams(params)
    const suffix = search.toString() ? `?${search.toString()}` : ""
    return get(`/reviews${suffix}`)
  },
  getByProduct(productId, params = {}) {
    const search = new URLSearchParams(params)
    const suffix = search.toString() ? `?${search.toString()}` : ""
    return get(`/products/${productId}/reviews${suffix}`)
  },
  create(productId, review) {
    return post(`/products/${productId}/reviews`, review)
  },
  update(reviewId, review) {
    return patch(`/reviews/${reviewId}`, review)
  },
  remove(reviewId) {
    return del(`/reviews/${reviewId}`)
  },
}

export const ordersApi = {
  create(order) {
    return post("/orders", order)
  },
  getMine(params = {}) {
    const search = new URLSearchParams(params)
    const suffix = search.toString() ? `?${search.toString()}` : ""
    return get(`/orders/my${suffix}`)
  },
  getAll(params = {}) {
    const search = new URLSearchParams(params)
    const suffix = search.toString() ? `?${search.toString()}` : ""
    return get(`/orders${suffix}`)
  },
  updateStatus(id, status) {
    return patch(`/orders/${id}`, { status })
  },
}

export const tagsApi = {
  async getAll(params = {}) {
    const search = new URLSearchParams(params)
    const suffix = search.toString() ? `?${search.toString()}` : ""
    return get(`/tags${suffix}`)
  },
}

export async function fetchWithAuth(input, init = {}) {
  const buildHeaders = (token) => {
    const headers = new Headers(init.headers || {})
    if (token) {
      headers.set("Authorization", `Bearer ${token}`)
    } else {
      headers.delete("Authorization")
    }
    return headers
  }

  const initialToken = getToken()
  let response = await fetch(input, {
    ...init,
    headers: buildHeaders(initialToken),
  })

  if (
    (response.status === 401 || response.status === 403) &&
    !init._isRetry &&
    getRefreshToken()
  ) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      response = await fetch(input, {
        ...init,
        _isRetry: true,
        headers: buildHeaders(newToken),
      })
    }
  }

  return response
}

export { API_BASE, get, post, patch, del }
