import axios, { AxiosError } from 'axios'
import { toast } from 'sonner'

const TOKEN_KEY = 'clouddocs_token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api',
  headers: { Accept: 'application/json' },
})

// Attach bearer token to every request.
api.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Centralized error handling.
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status
    if (status === 401) {
      tokenStore.clear()
      // Avoid redirect loop on the auth pages themselves.
      if (!['/login', '/register', '/'].includes(window.location.pathname)) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

/** Pull a human-readable message out of a Laravel error response. */
export function apiError(error: unknown, fallback = 'Something went wrong.'): string {
  const e = error as AxiosError<{ message?: string; errors?: Record<string, string[]> }>
  if (e.response?.data?.errors) {
    return Object.values(e.response.data.errors)[0]?.[0] ?? fallback
  }
  return e.response?.data?.message ?? fallback
}

export function toastError(error: unknown, fallback?: string) {
  toast.error(apiError(error, fallback))
}
