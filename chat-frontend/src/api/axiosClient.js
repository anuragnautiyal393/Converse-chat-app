import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach the JWT to every outgoing request, if we have one.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Centralized response handling: normalize errors, react to expired/invalid sessions.
let onUnauthorized = null

/**
 * Lets AuthContext register a callback (e.g. logout + redirect) without
 * this module needing to import React context directly.
 */
export function registerUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const message =
      error?.response?.data?.message || error?.response?.data?.error || error?.message || 'Something went wrong.'

    if (status === 401 && typeof onUnauthorized === 'function') {
      onUnauthorized()
    }

    return Promise.reject({ status, message, original: error })
  }
)

export default api
