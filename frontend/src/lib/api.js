const BASE = '/api'

async function request(path, { method = 'GET', body, token } = {}) {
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

  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`)
  }

  return data
}

async function uploadImage(file, token) {
  const formData = new FormData()
  formData.append('image', file)

  const res = await fetch(`${BASE}/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  })

  const data = await res.json().catch(() => null)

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
