import React, { lazy, Suspense } from "react"
import { Routes, Route, Navigate } from "react-router"
import Home from "../Pages/Home"
import Error from "../Component/Error"
const Account = lazy(() => import("../Pages/Account"))
const Loyalty = lazy(() => import("../Pages/Loyalty"))
const SearchPage = lazy(() => import("../Pages/SearchPage"))
const BasketDetail = lazy(() => import("../Pages/BasketDetail"))
const EGiftCard = lazy(() => import("../Pages/EGiftCard"))
const Fave = lazy(() => import("../Pages/Fave"))
const Detail = lazy(() => import("../Pages/Detail"))
function AppRouter() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
    <Routes>
      <Route path="/" element={<Navigate to="/home" />} />
      <Route path="/home" element={<Home />} />
      <Route path="/product/:title/:shade" element={<Detail />} />
      <Route path="/wishlist" element={<Fave />} />
      <Route path="/egift-card" element={<EGiftCard />} />
      <Route path="/loyalty" element={<Loyalty />} />
      <Route path="/account" element={<Account />} />
      <Route path="/basket" element={<BasketDetail />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="*" element={<Error />} />
    </Routes>
    </Suspense>
  )
}

export default AppRouter
