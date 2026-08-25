export const TOKEN_STORAGE_KEY = 'nexus_admin_token'
export const REFRESH_TOKEN_STORAGE_KEY = 'nexus_admin_refresh_token'
export const AUTH_EXPIRED_EVENT = 'nexus:auth-expired'
export const TOKENS_REFRESHED_EVENT = 'nexus:tokens-refreshed'

export function storeTokens(token, refreshToken) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken)
}

export function getStoredRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)
}

export function clearStoredTokens() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY)
}
