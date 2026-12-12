import axios from "axios"

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4000"

export const TOKEN_STORAGE_KEY = "ct_token"

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // Render free plan yuxudan oyananda 30+ san çəkə bilər,
  headers: {
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error?.response?.status === 401 &&
      !error.config?.url?.includes("/auth/change-password") && // səhv cari şifrə logout etməsin
      localStorage.getItem(TOKEN_STORAGE_KEY)
    ) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      window.dispatchEvent(new CustomEvent("ct:unauthorized"))
    }
    return Promise.reject(error)
  },
)

export function getApiErrorMessage(err, fallback = "Something went wrong") {
  return (
    err?.response?.data?.error?.message ||
    err?.response?.data?.message ||
    err?.message ||
    fallback
  )
}
