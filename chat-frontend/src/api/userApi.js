import api from './axiosClient'

/**
 * User directory endpoints.
 *   GET /users               -> { users }            all users (minus self)
 *   GET /users/search?q=...  -> { users }            search by name/email
 */

export async function fetchAllUsers() {
  const { data } = await api.get('/users')
  return data
}

export async function searchUsers(query) {
  const { data } = await api.get("/users", {
    params: { search: query },
  })
  return data
}
