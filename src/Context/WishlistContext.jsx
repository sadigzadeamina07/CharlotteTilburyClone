import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react"
import { useBasket } from "./BasketContext"
import { useAuth } from "./AuthContext"
import { useProduct } from "./DataContext"
import { api } from "../api/client"

const WishlistContext = createContext()
const GUEST_WISHLIST_KEY = "ct_guest_wishlist"

function loadGuestWishlist() {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(loadGuestWishlist)
  const { removeFromBasket } = useBasket()
  const { isAuthenticated } = useAuth()
  const { trending, bestSellers, findProductByBackendId } = useProduct()
  const wasAuthenticatedRef = useRef(false)

  useEffect(() => {
    if (!isAuthenticated) {
      try {
        localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlist))
      } catch {
        // ignore storage errors
      }
    }
  }, [wishlist, isAuthenticated])

  const resolveBackendId = useCallback(
    (product) => {
      if (product?.backendId) return product.backendId
      if (product?.productId) return product.productId
      const titleKey = (product?.title || "").trim().toLowerCase()
      if (!titleKey) return null
      const match = [...trending, ...bestSellers].find(
        (p) => (p.title || "").trim().toLowerCase() === titleKey && p.backendId,
      )
      return match?.backendId || null
    },
    [trending, bestSellers],
  )

  const mapBackendWishlist = useCallback(
    (items) =>
      (items || []).map((entry) => {
        const match = findProductByBackendId(entry.productId, entry.product?.name)
        if (match) {
          return {
            ...match,
            backendId: entry.productId,
            wishlistItemId: entry.id,
          }
        }
        return {
          id: entry.productId,
          backendId: entry.productId,
          wishlistItemId: entry.id,
          title: entry.product?.name || "Product",
          subtitle: "Standard Size",
          price: Number(((entry.product?.price || 0) / 100).toFixed(2)),
          images: { main: "/assets/img/logo.png", hover: "/assets/img/logo.png" },
          shades: [],
        }
      }),
    [findProductByBackendId],
  )

  const fetchBackendWishlist = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const res = await api.get("/wishlist")
      setWishlist(mapBackendWishlist(res.data?.data || []))
    } catch {
      // keep existing state if server unreachable
    }
  }, [isAuthenticated, mapBackendWishlist])

  useEffect(() => {
    if (isAuthenticated && !wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = true
      const syncGuestAndFetch = async () => {
        const guestItems = loadGuestWishlist()
        if (guestItems.length > 0) {
          for (const item of guestItems) {
            const productId = resolveBackendId(item)
            if (productId) {
              try {
                await api.post("/wishlist", { productId })
              } catch {
                // ignore 409 already in wishlist
              }
            }
          }
          localStorage.removeItem(GUEST_WISHLIST_KEY)
        }
        await fetchBackendWishlist()
      }
      syncGuestAndFetch()
    } else if (!isAuthenticated && wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false
      setWishlist(loadGuestWishlist())
    }
  }, [isAuthenticated, fetchBackendWishlist, resolveBackendId])

  useEffect(() => {
    if (!isAuthenticated) return
    setWishlist((prev) =>
      prev.map((item) => {
        if (item.images?.main && item.images.main !== "/assets/img/logo.png") return item
        const match = findProductByBackendId(item.backendId, item.title)
        if (!match) return item
        return {
          ...match,
          backendId: item.backendId,
          wishlistItemId: item.wishlistItemId,
        }
      }),
    )
  }, [trending, bestSellers, isAuthenticated, findProductByBackendId])

  const isSame = (a, b) =>
    (a.wishlistItemId && b.wishlistItemId && a.wishlistItemId === b.wishlistItemId) ||
    (a.title === b.title &&
      (a.selectedShade?.name || "") === (b.selectedShade?.name || ""))

  const toggleWishlist = async (product) => {
    const existing = wishlist.find((item) => isSame(item, product))
    if (existing) {
      setWishlist((prev) => prev.filter((item) => !isSame(item, existing)))
      if (isAuthenticated && existing.wishlistItemId) {
        try {
          await api.delete(`/wishlist/${existing.wishlistItemId}`)
        } catch {
          // ignore
        }
      }
      return
    }

    const backendId = resolveBackendId(product)
    const itemToAdd = { ...product, backendId }
    setWishlist((prev) => [...prev, itemToAdd])

    if (isAuthenticated && backendId) {
      try {
        const res = await api.post("/wishlist", { productId: backendId })
        const created = res.data?.data
        if (created?.id) {
          setWishlist((prev) =>
            prev.map((item) =>
              isSame(item, itemToAdd)
                ? { ...item, wishlistItemId: created.id, backendId }
                : item,
            ),
          )
        }
      } catch {
        // ignore if already exists or offline
      }
    }
  }

  const isInWishlist = (product) =>
    product && wishlist.some((item) => isSame(item, product))

  const moveToWishlist = async (product) => {
    if (!wishlist.find((item) => isSame(item, product))) {
      await toggleWishlist(product)
    }
    await removeFromBasket(product)
  }

  const removeFromWishlist = async (product) => {
    setWishlist((prev) => prev.filter((item) => !isSame(item, product)))
    if (isAuthenticated && product?.wishlistItemId) {
      try {
        await api.delete(`/wishlist/${product.wishlistItemId}`)
      } catch {
        // ignore
      }
    }
  }

  const wishlistCount = wishlist.length

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount,
        toggleWishlist,
        isInWishlist,
        moveToWishlist,
        removeFromWishlist,
        refreshWishlist: fetchBackendWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  return useContext(WishlistContext)
}
