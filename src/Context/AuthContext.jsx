import React, { createContext, useContext, useEffect, useState, useCallback } from "react"
import { api, TOKEN_STORAGE_KEY } from "../api/client"

const AuthContext = createContext()

function normalizeUser(raw) {
  if (!raw) return null
  return {
    id: raw.id,
    email: raw.email,
    firstName: raw.firstName ?? raw.firstname ?? "",
    lastName: raw.lastName ?? raw.lastname ?? "",
    role: raw.role || "USER",
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY))
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)))
  const [isAccountOpen, setIsAccountOpen] = useState(false)

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const fetchMe = useCallback(async () => {
    const stored = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!stored) {
      setAuthLoading(false)
      setUser(null)
      return null
    }
    // 3 cəhd: Render free plan yuxudan oyananda ilk sorğu gec cavab verir.
    // Token YALNIZ server 401 deyəndə silinir; şəbəkə/timeout/CORS xətasında qalır.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await api.get("/auth/me")
        const normalized = normalizeUser(res.data?.data)
        setUser(normalized)
        setAuthLoading(false)
        return normalized
      } catch (err) {
        if (err?.response?.status === 401) {
          logout()
          setAuthLoading(false)
          return null
        }
        await new Promise((resolve) => setTimeout(resolve, 3000))
      }
    }
    setAuthLoading(false)
    return null
  }, [logout])

  useEffect(() => {
    fetchMe()
  }, [fetchMe])

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null)
      setUser(null)
    }
    window.addEventListener("ct:unauthorized", handleUnauthorized)
    return () => window.removeEventListener("ct:unauthorized", handleUnauthorized)
  }, [])

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password })
    const { token: jwt, user: rawUser } = res.data?.data || {}
    if (!jwt) throw new Error("Token not returned from server")
    localStorage.setItem(TOKEN_STORAGE_KEY, jwt)
    setToken(jwt)
    const normalized = normalizeUser(rawUser)
    setUser(normalized)
    return normalized
  }

  const register = async ({ email, firstName, lastName, password }) => {
    await api.post("/auth/register", { email, firstName, lastName, password })
    return login(email, password)
  }

  const updateProfile = async ({ firstName, lastName }) => {
    const res = await api.patch("/auth/me", { firstName, lastName })
    const normalized = normalizeUser(res.data?.data)
    setUser(normalized)
    return normalized
  }

  const changePassword = async ({ currentPassword, newPassword }) => {
    await api.post("/auth/change-password", { currentPassword, newPassword })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authLoading,
        isAuthenticated: Boolean(token && user),
        isAccountOpen,
        setIsAccountOpen,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        refreshUser: fetchMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
