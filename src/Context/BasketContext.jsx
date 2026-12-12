import React, { createContext, useState, useContext, useEffect, useCallback, useRef } from "react"
import { api } from "../api/client"
import { useAuth } from "./AuthContext"
import { useProduct } from "./DataContext"

const BasketContext = createContext()
const GUEST_BASKET_KEY = "ct_guest_basket"

function loadGuestBasket() {
  try {
    const raw = localStorage.getItem(GUEST_BASKET_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

// eGift Card alıcı məlumatı (EGiftCard səhifəsi yazır): { [productId]: {...} }
function loadGiftDetails() {
  try {
    return JSON.parse(localStorage.getItem("ct_gift_details") || "{}")
  } catch {
    return {}
  }
}

export function BasketProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const { trending, bestSellers, findProductByBackendId } = useProduct()

  const [basket, setBasket] = useState(loadGuestBasket)
  const [basketOpen, setBasketOpen] = useState(false)
  const [syncingBasket, setSyncingBasket] = useState(false)
  const wasAuthenticatedRef = useRef(false)

  useEffect(() => {
    document.body.style.overflow = basketOpen ? "hidden" : "auto"
  }, [basketOpen])

  useEffect(() => {
    if (!isAuthenticated) {
      try {
        localStorage.setItem(GUEST_BASKET_KEY, JSON.stringify(basket))
      } catch {
        // ignore storage quota errors
      }
    }
  }, [basket, isAuthenticated])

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

  const mapBackendCartItems = useCallback(
    (items) =>
      (items || []).map((entry) => {
        if (/^egift card/i.test(entry.products?.name || "")) {
          const giftDetails = loadGiftDetails()[entry.productId] || null
          return {
            id: `egift-${entry.productId}`,
            backendId: entry.productId,
            cartItemId: entry.id,
            isGiftCard: true,
            giftDetails,
            title: entry.products.name,
            subtitle: giftDetails ? `For ${giftDetails.recipientName}` : "Digital gift card",
            price: Number(((entry.products.price || 0) / 100).toFixed(2)),
            stock: entry.products.stock ?? 0,
            images: { main: "/assets/img/egift/card-blank.webp", hover: "/assets/img/egift/card-blank.webp" },
            quantity: entry.quantity,
          }
        }
        const match = findProductByBackendId(entry.productId, entry.products?.name)
        if (match) {
          return {
            ...match,
            backendId: entry.productId,
            cartItemId: entry.id,
            quantity: entry.quantity,
          }
        }
        return {
          id: entry.productId,
          backendId: entry.productId,
          cartItemId: entry.id,
          title: entry.products?.name || "Product",
          subtitle: "Standard Size",
          price: Number(((entry.products?.price || 0) / 100).toFixed(2)),
          stock: entry.products?.stock ?? 0,
          images: { main: "/assets/img/logo.png", hover: "/assets/img/logo.png" },
          quantity: entry.quantity,
        }
      }),
    [findProductByBackendId],
  )

  const fetchBackendCart = useCallback(async () => {
    if (!isAuthenticated) return
    setSyncingBasket(true)
    try {
      const res = await api.get("/cart")
      const items = res.data?.data?.items || []
      setBasket(mapBackendCartItems(items))
    } catch {
      // keep existing state if server unreachable
    } finally {
      setSyncingBasket(false)
    }
  }, [isAuthenticated, mapBackendCartItems])

  useEffect(() => {
    if (isAuthenticated && !wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = true
      const syncGuestAndFetch = async () => {
        const guestItems = loadGuestBasket()
        if (guestItems.length > 0) {
          for (const item of guestItems) {
            const productId = resolveBackendId(item)
            if (productId) {
              try {
                await api.post("/cart", {
                  productId,
                  quantity: Math.min(99, Math.max(1, Number(item.quantity) || 1)),
                })
              } catch {
                // ignore individual merge errors
              }
            }
          }
          localStorage.removeItem(GUEST_BASKET_KEY)
        }
        await fetchBackendCart()
      }
      syncGuestAndFetch()
    } else if (!isAuthenticated && wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false
      setBasket(loadGuestBasket())
    }
  }, [isAuthenticated, fetchBackendCart, resolveBackendId])

  useEffect(() => {
    if (!isAuthenticated) return
    setBasket((prev) =>
      prev.map((item) => {
        if (item.images?.main && item.images.main !== "/assets/img/logo.png") return item
        const match = findProductByBackendId(item.backendId, item.title)
        if (!match) return item
        return {
          ...match,
          backendId: item.backendId,
          cartItemId: item.cartItemId,
          quantity: item.quantity,
        }
      }),
    )
  }, [trending, bestSellers, isAuthenticated, findProductByBackendId])

  const isSameProduct = (item1, item2) => {
    const shade1 = item1.selectedShade?.name || ""
    const shade2 = item2.selectedShade?.name || ""
    if (item1.cartItemId && item2.cartItemId) {
      return item1.cartItemId === item2.cartItemId
    }
    return item1.title === item2.title && shade1 === shade2
  }

  const removeFromBasket = async (product) => {
    setBasket((prev) => prev.filter((item) => !isSameProduct(item, product)))
    if (isAuthenticated && product?.cartItemId) {
      try {
        await api.delete(`/cart/${product.cartItemId}`)
      } catch {
        // ignore network error
      }
    }
  }

  const updateQuantity = async (product, newQty) => {
    const qty = Number(newQty)
    if (qty <= 0) return removeFromBasket(product)

    setBasket((prev) =>
      prev.map((item) =>
        isSameProduct(item, product) ? { ...item, quantity: qty } : item,
      ),
    )

    if (isAuthenticated && product?.cartItemId) {
      try {
        await api.patch(`/cart/${product.cartItemId}`, {
          quantity: Math.min(99, Math.max(1, qty)),
        })
      } catch {
        await fetchBackendCart()
      }
    }
  }

  const addToBasket = async (product) => {
    const existing = basket.find((item) => isSameProduct(item, product))
    if (existing) {
      await updateQuantity(existing, existing.quantity + 1)
      setBasketOpen(true)
      return
    }

    const backendId = resolveBackendId(product)
    const itemToAdd = { ...product, backendId, quantity: 1 }
    setBasket((prev) => [...prev, itemToAdd])
    setBasketOpen(true)

    if (isAuthenticated && backendId) {
      try {
        const res = await api.post("/cart", { productId: backendId, quantity: 1 })
        const created = res.data?.data
        if (created?.id) {
          setBasket((prev) =>
            prev.map((item) =>
              isSameProduct(item, itemToAdd)
                ? { ...item, cartItemId: created.id, backendId }
                : item,
            ),
          )
        }
      } catch {
        // keep optimistic UI item if offline
      }
    }
  }

  const clearBasket = () => {
    setBasket([])
    localStorage.removeItem(GUEST_BASKET_KEY)
  }

  const totalPrice = basket.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0,
  )
  const totalItems = basket.reduce((sum, item) => sum + item.quantity, 0)
  const FREE_SHIPPING_THRESHOLD_GBP = 50

  return (
    <BasketContext.Provider
      value={{
        basket,
        basketOpen,
        setBasketOpen,
        addToBasket,
        removeFromBasket,
        updateQuantity,
        clearBasket,
        refreshBasket: fetchBackendCart,
        syncingBasket,
        totalPrice,
        totalItems,
        FREE_SHIPPING_THRESHOLD_GBP,
      }}
    >
      {children}
    </BasketContext.Provider>
  )
}

export function useBasket() {
  return useContext(BasketContext)
}
