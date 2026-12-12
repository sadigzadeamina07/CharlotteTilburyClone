import React, { useState, createContext, useContext, useEffect, useCallback } from "react"
import { countriesList, exchangeRates } from "../Data/countriesData"
import { menuData, mobileMenuData } from "../Data/menuData"
import { footerLinks, topCards } from "../Data/footerData"
import { allAccordionSections } from "../Data/accordionData"
import { api } from "../api/client"

export const ProductContext = createContext()

// Böyük JSON-lar ayrıca yüklənir ki, ilk açılış sürətli olsun
const withIds = (list, prefix, category) =>
  list.map((p, i) => ({ ...p, id: `${prefix}-${i}`, category: p.category || category }))

const loadBaseProducts = () =>
  Promise.all([
    import("../Data/CharlotteTilbury_TrendingNow_Full.json"),
    import("../Data/CharlotteTilbury_BestSellers_Full.json"),
  ]).then(([t, b]) => [
    withIds(t.default, "trending", "trending"),
    withIds(b.default, "bs", "best-sellers"),
  ])

export const DataProvider = ({ children }) => {
  const formatPrice = (basePrice, selectedCountry) => {
    const cleanedPrice = String(basePrice)
      .split("")
      .filter((char) => (char >= "0" && char <= "9") || char === ".")
      .join("")

    const numPrice = Number(cleanedPrice)
    if (isNaN(numPrice)) return ""
    const currencySymbol = selectedCountry.currency.split(" ")[1]
    const rate = exchangeRates[selectedCountry.currency]
    return `${currencySymbol}${(numPrice * rate).toFixed(2)}`
  }

  const [trending, setTrending] = useState([])
  const [bestSellers, setBestSellers] = useState([])
  const [categories, setCategories] = useState([])
  const [backendOnline, setBackendOnline] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState(
    countriesList["EUROPE"].find((c) => c.name === "United Kingdom"),
  )

  const refreshProducts = useCallback(async () => {
    const [baseTrending, baseBestSellers] = await loadBaseProducts()
    // backend gözləmədən məhsulları göstər
    setTrending((prev) => (prev.length ? prev : baseTrending))
    setBestSellers((prev) => (prev.length ? prev : baseBestSellers))
    try {
      const [catRes, firstPageRes] = await Promise.all([
        api.get("/categories"),
        api.get("/products", { params: { page: 1, limit: 50 } }),
      ])

      const cats = catRes.data?.data || []
      setCategories(cats)

      const firstData = firstPageRes.data?.data || []
      const total = firstPageRes.data?.total || firstData.length
      const totalPages = Math.ceil(total / 50)

      let allBackendProducts = [...firstData]
      if (totalPages > 1) {
        const restRequests = []
        for (let page = 2; page <= totalPages; page++) {
          restRequests.push(api.get("/products", { params: { page, limit: 50 } }))
        }
        const restResponses = await Promise.all(restRequests)
        for (const res of restResponses) {
          allBackendProducts = allBackendProducts.concat(res.data?.data || [])
        }
      }

      const byName = new Map()
      for (const bp of allBackendProducts) {
        if (bp?.name) {
          byName.set(bp.name.trim().toLowerCase(), bp)
        }
      }

      const enrichItem = (item) => {
        const key = (item.title || "").trim().toLowerCase()
        const match = byName.get(key)
        if (!match) return item
        return {
          ...item,
          backendId: match.id,
          categoryId: match.categoryId,
          stock: match.stock,
          outOfStock: match.stock <= 0 || item.outOfStock === true,
        }
      }

      const enrichedTrending = baseTrending.map(enrichItem)
      const enrichedBestSellers = baseBestSellers.map(enrichItem)

      const knownTitles = new Set(
        [...enrichedTrending, ...enrichedBestSellers].map((p) =>
          (p.title || "").trim().toLowerCase(),
        ),
      )

      const extraBestSellers = []
      for (const bp of allBackendProducts) {
        const key = (bp.name || "").trim().toLowerCase()
        if (!key || knownTitles.has(key)) continue
        if (key.startsWith("egift card")) continue // gift card ana səhifədə görünməsin
        knownTitles.add(key)
        extraBestSellers.push({
          id: `db-${bp.id}`,
          backendId: bp.id,
          categoryId: bp.categoryId,
          title: bp.name,
          subtitle: "Standard Size",
          description: bp.description || "",
          price: Number((bp.price / 100).toFixed(2)),
          stock: bp.stock,
          outOfStock: bp.stock <= 0,
          images: {
            main: "/assets/img/logo.png",
            hover: "/assets/img/logo.png",
          },
          shades: [],
          galleryImages: [],
        })
      }

      setTrending(enrichedTrending)
      setBestSellers([...enrichedBestSellers, ...extraBestSellers])
      setBackendOnline(true)
    } catch {
      setBackendOnline(false)
    }
  }, [])

  useEffect(() => {
    refreshProducts()
  }, [refreshProducts])

  const findProductByBackendId = useCallback(
    (backendId, fallbackName) => {
      const all = [...trending, ...bestSellers]
      return (
        all.find((p) => p.backendId === backendId) ||
        (fallbackName
          ? all.find(
              (p) =>
                (p.title || "").trim().toLowerCase() ===
                fallbackName.trim().toLowerCase(),
            )
          : null) ||
        null
      )
    },
    [trending, bestSellers],
  )

  const convertPrice = (gbpPrice, country) => {
    const rate = exchangeRates[(country || selectedCountry).currency]
    return gbpPrice * rate
  }

  return (
    <ProductContext.Provider
      value={{
        trending,
        bestSellers,
        setTrending,
        setBestSellers,
        categories,
        backendOnline,
        refreshProducts,
        findProductByBackendId,
        selectedCountry,
        setSelectedCountry,
        countries: countriesList,
        menuData,
        mobileMenuData,
        footerLinks,
        topCards,
        allAccordionSections,
        formatPrice,
        convertPrice,
      }}
    >
      {children}
    </ProductContext.Provider>
  )
}

export const useProduct = () => useContext(ProductContext)
