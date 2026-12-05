import api from './axiosClient'

/**
 * Auth endpoints — adjust paths here if your backend uses different routes.
 * Assumed shape, common in MERN chat-app boilerplates (e.g. /api/auth/*):
 *   POST /auth/register  { name, email, password }      -> { user, token }
 *   POST /auth/login     { email, password }             -> { user, token }
 *   GET  /auth/me                                         -> { user }
 *   PUT  /auth/profile   { name, avatar, ... }            -> { user }
 */

export async function registerUser({ username, email, password }) {
    const { data } = await api.post('/auth/register', {
    name: username,
    email,
    password,
  })

  return data
}

// export async function loginUser({ email, password }) {
//   const { data } = await api.post('/auth/login', { email, password })
//   return data
// }
export async function loginUser(payload) {
  const response = await api.post('/auth/login', payload)

  console.log("LOGIN API RESPONSE:", response)
  console.log("LOGIN API DATA:", response.data)

  return response.data
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me')
  return data.user
}

export async function updateProfile(payload) {
  const { data } = await api.put('/auth/profile', payload)
  return data
}
