const TOKEN_KEY = "gadgetarium_token"
const REFRESH_TOKEN_KEY = "gadgetarium_refresh_token"

export function saveToken(token) {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token)
  }
}

export function getToken() {
  if (typeof window === "undefined") return ""
  return localStorage.getItem(TOKEN_KEY) || ""
}

export function removeToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY)
  }
}

export function saveRefreshToken(token) {
  if (typeof window !== "undefined") {
    localStorage.setItem(REFRESH_TOKEN_KEY, token)
  }
}

export function getRefreshToken() {
  if (typeof window === "undefined") return ""
  return localStorage.getItem(REFRESH_TOKEN_KEY) || ""
}

export function removeRefreshToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  }
}

export function saveAuthTokens({ accessToken, refreshToken }) {
  if (accessToken) saveToken(accessToken)
  if (refreshToken) saveRefreshToken(refreshToken)
}

export function clearAuthTokens() {
  removeToken()
  removeRefreshToken()
}

export function decodeToken() {
  const token = getToken()
  if (!token) return null

  try {
    const payload = token.split(".")[1]
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/")
    const decoded = JSON.parse(window.atob(normalized))
    return decoded
  } catch {
    return null
  }
}
