import {
  AUTH_EXPIRED_EVENT,
  TOKENS_REFRESHED_EVENT,
  clearStoredTokens,
  getStoredRefreshToken,
  storeTokens,
} from './auth-storage.js'

const BASE = '/api'

let refreshPromise = null

function refreshAccessToken() {
  const storedRefreshToken = getStoredRefreshToken()

  if (!storedRefreshToken) {
    clearStoredTokens()
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    return Promise.resolve(null)
  }

  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE}/admin/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: storedRefreshToken }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => null)
        if (!res.ok) throw new Error(data?.error || 'Session expired.')
        storeTokens(data.token, data.refreshToken)
        window.dispatchEvent(new CustomEvent(TOKENS_REFRESHED_EVENT, { detail: { token: data.token } }))
        return data.token
      })
      .catch((err) => {
        clearStoredTokens()
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
        throw err
      })
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

async function request(path, { method = 'GET', body, token, skipRefresh = false } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (res.status === 204) return null

  const data = await res.json().catch(() => null)

  if (res.status === 401 && token && !skipRefresh) {
    const newToken = await refreshAccessToken().catch(() => null)
    if (newToken) return request(path, { method, body, token: newToken, skipRefresh: true })
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`)
  }

  return data
}

async function uploadImage(file, token, skipRefresh = false) {
  const formData = new FormData()
  formData.append('image', file)

  const res = await fetch(`${BASE}/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  })

  const data = await res.json().catch(() => null)

  if (res.status === 401 && !skipRefresh) {
    const newToken = await refreshAccessToken().catch(() => null)
    if (newToken) return uploadImage(file, newToken, true)
  }

  if (!res.ok) {
    throw new Error(data?.error || `Upload failed with status ${res.status}`)
  }

  return data
}

export const api = {
  getGames: () => request('/games'),
  createGame: (data, token) => request('/games', { method: 'POST', body: data, token }),
  updateGame: (id, data, token) => request(`/games/${id}`, { method: 'PUT', body: data, token }),
  deleteGame: (id, token) => request(`/games/${id}`, { method: 'DELETE', token }),
  uploadImage,

  createBooking: (data) => request('/bookings', { method: 'POST', body: data }),
  getAvailability: (date, platform) => {
    const qs = new URLSearchParams({ date, platform }).toString()
    return request(`/bookings/availability?${qs}`)
  },
  getBookings: (token, params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return request(`/bookings${qs ? `?${qs}` : ''}`, { token })
  },
  updateBookingStatus: (id, status, token) =>
    request(`/bookings/${id}`, { method: 'PATCH', body: { status }, token }),

  adminLogin: (username, password) =>
    request('/admin/login', { method: 'POST', body: { username, password } }),

  getConsoles: () => request('/consoles'),
  updateConsoleAvailability: (id, available, token) =>
    request(`/consoles/${id}`, { method: 'PATCH', body: { available }, token }),
}
