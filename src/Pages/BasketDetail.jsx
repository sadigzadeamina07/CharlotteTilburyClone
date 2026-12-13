import React, { useState, useEffect } from "react"
import { Link } from "react-router"
import { X, Minus, Plus, Heart, ChevronDown, ChevronUp, Check, Lock, Tag } from "lucide-react"

import { FaHeart, FaRegHeart } from "react-icons/fa"
import { useBasket } from "../Context/BasketContext"
import { useWishlist } from "../Context/WishlistContext"
import { useProduct } from "../Context/DataContext"
import { useAuth } from "../Context/AuthContext"
import { api, getApiErrorMessage } from "../api/client"
import GiftCardImage from "../Component/GiftCardImage"

const COUPON_KEY = "ct_coupon" // tətbiq olunmuş kod refresh-də qalsın (endirim backend-dən yenidən hesablanır)
const readCoupon = () => {
  try {
    return localStorage.getItem(COUPON_KEY) || ""
  } catch {
    return ""
  }
}

function BasketDetail() {
  useEffect(() => {
  window.scrollTo({ top: 0, behavior: "instant" })
}, [])
  const {
    basket,
    updateQuantity,
    removeFromBasket,
    clearBasket,
    totalPrice,
    totalItems,
    FREE_SHIPPING_THRESHOLD_GBP,
  } = useBasket()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { formatPrice, selectedCountry, convertPrice, refreshProducts } = useProduct()
  const { user, isAuthenticated, authLoading, setIsAccountOpen } = useAuth()
  const [promoOpen, setPromoOpen] = useState(() => !!readCoupon())
  const [giftOpen, setGiftOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false)
  const [checkoutError, setCheckoutError] = useState("")
  const [createdOrder, setCreatedOrder] = useState(null)
  const [promoInput, setPromoInput] = useState(readCoupon)
  const [giftMessage, setGiftMessage] = useState("")
  const [couponCode, setCouponCode] = useState(readCoupon)
  const [promo, setPromo] = useState(null) // { code, discountCents } backend önizləməsi
  const [promoError, setPromoError] = useState("")
  const [coinChoice, setCoinChoice] = useState(0)
  const [loyalty, setLoyalty] = useState(null)
  const [savedAddresses, setSavedAddresses] = useState([])
  const [saveAddress, setSaveAddress] = useState(false)
  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    line1: "",
    line2: "",
    city: "",
    postalCode: "",
    country: "",
  })

  useEffect(() => {
    setShippingAddress((prev) => ({
      ...prev,
      fullName:
        prev.fullName ||
        (user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : ""),
      country: prev.country || selectedCountry?.name || "United Kingdom",
    }))
  }, [user, selectedCountry])

  useEffect(() => {
    try {
      if (couponCode) localStorage.setItem(COUPON_KEY, couponCode)
      else localStorage.removeItem(COUPON_KEY)
    } catch {
      // ignore storage errors
    }
  }, [couponCode])

  // promo kodu backend yoxlayır (GET /coupons/preview), səbət dəyişəndə yenidən hesablanır
  useEffect(() => {
    if (authLoading) return // refresh-də login yoxlanışı bitənə qədər gözlə
    if (!couponCode) {
      setPromo(null)
      setPromoError("")
      return
    }
    if (!isAuthenticated) {
      setPromo(null)
      setPromoError("Log in to use a promo code")
      return
    }
    let cancelled = false
    api
      .get("/coupons/preview", { params: { code: couponCode } })
      .then((res) => {
        if (cancelled) return
        setPromo(res.data?.data)
        setPromoError("")
      })
      .catch((err) => {
        if (cancelled) return
        setPromo(null)
        setPromoError(getApiErrorMessage(err, "Invalid promo code"))
      })
    return () => {
      cancelled = true
    }
  }, [couponCode, totalPrice, isAuthenticated, authLoading])

  // yeni kodu əvvəl yoxlayır: yanlışdırsa köhnə etibarlı kod və endirim qalır
  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase()
    if (!code) return
    if (!isAuthenticated) {
      setPromoError("Log in to use a promo code")
      return
    }
    try {
      const res = await api.get("/coupons/preview", { params: { code } })
      setPromo(res.data?.data)
      setCouponCode(code)
      setPromoError("")
    } catch (err) {
      setPromoError(getApiErrorMessage(err, "Invalid promo code"))
    }
  }

  const discount = promo ? promo.discountCents / 100 : 0
  const totalAfterDiscount = Math.max(0, totalPrice - discount)

  const handleOpenCheckout = () => {
    setCheckoutError("")
    setCreatedOrder(null)
    if (!isAuthenticated) {
      setIsAccountOpen(true)
      return
    }
    setCheckoutOpen(true)
    api.get("/loyalty").then((r) => setLoyalty(r.data?.data)).catch(() => {})
    api.get("/addresses").then((r) => setSavedAddresses(r.data?.data || [])).catch(() => {})
  }

  const COIN_OPTIONS = [
    { coins: 150, off: 5 },
    { coins: 300, off: 10 },
  ]

  const applySavedAddress = (id) => {
    const a = savedAddresses.find((x) => String(x.id) === id)
    if (!a) return
    setShippingAddress({
      fullName: a.fullName,
      line1: a.line1,
      line2: a.line2 || "",
      city: a.city,
      postalCode: a.postalCode,
      country: a.country,
    })
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    setCheckoutError("")
    setCheckoutSubmitting(true)
    try {
      const payload = {
        shippingAddress: {
          fullName: shippingAddress.fullName.trim(),
          line1: shippingAddress.line1.trim(),
          ...(shippingAddress.line2.trim()
            ? { line2: shippingAddress.line2.trim() }
            : {}),
          city: shippingAddress.city.trim(),
          postalCode: shippingAddress.postalCode.trim(),
          country: shippingAddress.country.trim(),
        },
        ...(promo ? { couponCode } : {}),
        ...(coinChoice ? { useCoins: coinChoice } : {}),
      }
      const res = await api.post("/orders", payload)
      setCreatedOrder(res.data?.data)
      if (saveAddress) {
        api.post("/addresses", payload.shippingAddress).catch(() => {})
      }
      setCouponCode("")
      setPromoInput("")
      setCoinChoice(0)
      clearBasket()
      refreshProducts()
    } catch (err) {
      setCheckoutError(getApiErrorMessage(err, "Could not place order"))
    } finally {
      setCheckoutSubmitting(false)
    }
  }

  const handlePayCreatedOrder = async () => {
    if (!createdOrder?.id) return
    setCheckoutSubmitting(true)
    setCheckoutError("")
    try {
      const res = await api.post(`/orders/${createdOrder.id}/pay`)
      setCreatedOrder(res.data?.data)
    } catch (err) {
      setCheckoutError(getApiErrorMessage(err, "Payment failed"))
    } finally {
      setCheckoutSubmitting(false)
    }
  }
  const totalPriceConverted = convertPrice(totalPrice, selectedCountry)
  const thresholdConverted = convertPrice(FREE_SHIPPING_THRESHOLD_GBP, selectedCountry,)
  const isFreeShipping = basket.length === 0 || totalPriceConverted >= thresholdConverted
  return (
    <div className="bg-[#fcfcfc]  pt-4 pb-8 md:py-8">
      <div className="max-w-[1100px] mx-auto px-4 md:px-8">
        

        {basket.length === 0 ? (
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-7">
              <div className="flex justify-between items-end mb-6">
                <h1 className="text-[22px] font-optima uppercase   text-[#340c0c]">
                  Your Bag
                </h1>
                <span className="text-[22px] font-optima text-[#340c0c]">
                  
                  {formatPrice(totalPrice, selectedCountry)}
                </span>
              </div>
          <div className="min-h-[44vh] flex gap-5   justify-center  text-center items-center flex-col pb-5">
<h3 className="font-helveticaN text-2xl uppercase">There are no items in your bag</h3>
<p className=" font-sans">Once you have added items to your bag, they will appear here</p>
<Link to="/home">
      <button className="py-3 border    duration-300 px-2 uppercase hover:bg-[#340c0c] hover:text-white ">Shop best seller</button>
</Link>

              </div>

            </div>
            <div className="lg:col-span-5 mt-4 lg:mt-0">
              <div className="lg:sticky lg:top-28">
                <h2 className="font-optima uppercase   text-[14px] text-[#340c0c] mb-3">
                  Loyalty & Promotions
                </h2>
                <div className="bg-[#591b29] p-6 mb-6 text-white shadow-sm border border-[#4a0014]">
                  <h3 className="font-optima uppercase   text-[14px] mb-5 flex items-center gap-2 font-bold">
                    Unlock Magic Loyalty Rewards ✦
                  </h3>
                  <ul className="flex flex-col  gap-4 mb-6 text-[13px]">
                    <li className="flex      gap-3">
                      <span className="w-5 h-5 rounded-full border border-white/40 flex items-center justify-center text-[10px]">
                        CT
                      </span>
                      <span className="  ">
                        Earn  Loyalty coins with this
                        order
                      </span>
                    </li>
                    <li className="flex      gap-3">
                      <span className="w-5 h-5 flex items-center justify-center">
                        <Check size={16} strokeWidth={1.5} />
                      </span>
                      <span className="  ">
                        Get 15% off your first order
                      </span>
                    </li>
                    <li className="flex      gap-3">
                      <span className="w-5 h-5 flex items-center justify-center">
                        <Heart size={14} fill="currentColor" strokeWidth={0} />
                      </span>
                      <span className="  ">
                        See Loyalty rewards waiting for you!
                      </span>
                    </li>
                  </ul>
                  <button
                    onClick={() => setIsAccountOpen(true)}
                    className="bg-white text-[#340c0c] text-[12px] font-bold uppercase py-4 px-6 hover:bg-[#f9f8f6] w-full shadow-md hover:shadow-lg cursor-pointer"
                  >
                    {isAuthenticated ? `Signed in as ${user?.firstName} — View Account` : "Login or create an account"}
                  </button>
                </div>

            </div>
            </div>
          </div>

        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-7">
              <div className="flex justify-between items-end mb-6">
                <h1 className="text-[22px] font-optima uppercase   text-[#340c0c]">
                  Your Bag
                </h1>
                <span className="text-[22px] font-optima text-[#340c0c]">
                  
                  {formatPrice(totalPrice, selectedCountry)}
                </span>
              </div>

      

              {basket.some((i) => i.isGiftCard) && (
                <div className="border border-[#1a73e8] bg-[#f3f8ff] text-[#1a56b0] text-[14px] p-4 mb-4">
                  <b>Please Note:</b> Your bag contains an eGift card that will be sent directly to the recipient via email
                </div>
              )}
              {basket.map((item, index) => {
                const image =
                  item.selectedShade?.galleryImages?.[0] ||
                  item.images?.main
                const shadeName = item.selectedShade?.name || item.shade || item.subtitle
                const shadeSlug = (shadeName || "default").toLowerCase().split(" ").join("-")
                const productPath = `/product/${item.title}/${shadeSlug}`
                const itemPrice = item.price
                const liked = isInWishlist(item)
                return (
                  <div
                    key={`${item.title}-${shadeName}-${index}`}
                    className="flex gap-6 py-8 border-b border-[#eae6e6] relative group"
                  >
                    <button
                      onClick={() => removeFromBasket(item)}
                      className="absolute top-8 right-0 text-[#856d6d] hover:text-[#340c0c]  p-1 z-10"
                      aria-label="Remove item"
                    >
                      <X size={30} strokeWidth={1} />
                    </button>

                    {item.isGiftCard ? (
                      <div className="w-24 md:w-32 shrink-0 self-start">
                        <GiftCardImage label={formatPrice(itemPrice, selectedCountry)} />
                      </div>
                    ) : (
                    <Link
                      to={productPath}
                      state={{ product: item }}
                      className="w-24 h-24 md:w-32 md:h-32 bg-transparent block overflow-hidden"
                    >
                      <img
                        src={image}
                        alt={item.title}
                        className="w-full h-full object-contain    bg-white  hover:scale-105 duration-700"
                      />
                    </Link>
                    )}

                    <div className="flex flex-col pr-8 flex-1 justify-between">
                      <div>
                        <Link
                          to={item.isGiftCard ? "/egift-card" : productPath}
                          state={{ product: item }}
                          className="block group-hover:text-[#a06464]  "
                        >
                          <h3 className="font-optima uppercase text-[15px] font-bold text-[#340c0c]   line-clamp-2 mb-1  ">
                            {item.title}
                          </h3>
                        </Link>
                        <p className="text-[#856d6d] text-[11px] uppercase  mb-2">
                          {shadeName}
                        </p>
                        <p className="text-[#340c0c] text-[14px] mb-4">
                          {formatPrice(itemPrice, selectedCountry)}
                        </p>
                        {item.giftDetails && (
                          <dl className="text-[13px] text-[#340c0c] mb-4 flex flex-col gap-2">
                            <div>
                              <dt className="font-bold">Recipient Name:</dt>
                              <dd>{item.giftDetails.recipientName}</dd>
                            </div>
                            <div>
                              <dt className="font-bold">Email Address:</dt>
                              <dd className="break-all">{item.giftDetails.recipientEmail}</dd>
                            </div>
                            <div>
                              <dt className="font-bold">Delivery Date:</dt>
                              <dd>{item.giftDetails.sendDate || "Now"}</dd>
                            </div>
                            <div>
                              <dt className="font-bold">Gift Message:</dt>
                              <dd className="break-words">{item.giftDetails.message}</dd>
                            </div>
                          </dl>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mt-2">
                        <div className="flex items-center border w-fit border-[#d6cece] rounded-full      h-9">
                          <button
                            onClick={() =>
                              updateQuantity(item, item.quantity - 1)
                            }
                            className="px-3 text-[#340c0c] hover:text-[#a06464]   flex items-center justify-center h-full"
                          >
                            <Minus size={14} strokeWidth={1} />
                          </button>
                          <span className="w-6 text-center text-[#340c0c] text-[13px]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item, item.quantity + 1)
                            }
                            className="px-3 text-[#340c0c] hover:text-[#a06464]   flex items-center justify-center h-full"
                          >
                            <Plus size={14} strokeWidth={1} />
                          </button>
                        </div>

                        <button
                          onClick={() => toggleWishlist(item)}
                          className="group flex items-center gap-2 text-[12px] text-[#340c0c] hover:text-[#a06464]"
                        >
                          {liked ? (
                            <FaHeart size={16} color="#4a0014" />
                          ) : (
                            <FaRegHeart
                              size={16}
                              className=" group-hover:scale-110"
                            />
                          )}
                          <span>
                            {liked ? "Remove from wishlist" : "Move to wishlist"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="lg:col-span-5 mt-4 lg:mt-0">
              <div className="lg:sticky lg:top-28">
                <h2 className="font-optima uppercase   text-[14px] text-[#340c0c] mb-3">
                  Loyalty & Promotions
                </h2>
                <div className="bg-[#591b29] p-6 mb-6 text-white shadow-sm border border-[#4a0014]">
                  <h3 className="font-optima uppercase   text-[14px] mb-5 flex items-center gap-2 font-bold">
                    Unlock Magic Loyalty Rewards ✦
                  </h3>
                  <ul className="flex flex-col  gap-4 mb-6 text-[13px]">
                    <li className="flex      gap-3">
                      <span className="w-5 h-5 rounded-full border border-white/40 flex items-center justify-center text-[10px]">
                        CT
                      </span>
                      <span className="  ">
                        Earn {Math.floor(totalPriceConverted)} Loyalty coins with this
                        order
                      </span>
                    </li>
                    <li className="flex      gap-3">
                      <span className="w-5 h-5 flex items-center justify-center">
                        <Check size={16} strokeWidth={1.5} />
                      </span>
                      <span className="  ">
                        Get 15% off your first order
                      </span>
                    </li>
                    <li className="flex      gap-3">
                      <span className="w-5 h-5 flex items-center justify-center">
                        <Heart size={14} fill="currentColor" strokeWidth={0} />
                      </span>
                      <span className="  ">
                        See Loyalty rewards waiting for you!
                      </span>
                    </li>
                  </ul>
                  <button
                    onClick={() => setIsAccountOpen(true)}
                    className="bg-white text-[#340c0c] text-[12px] font-bold uppercase py-4 px-6 hover:bg-[#f9f8f6] w-full shadow-md hover:shadow-lg cursor-pointer"
                  >
                    {isAuthenticated ? `Signed in as ${user?.firstName} — View Account` : "Login or create an account"}
                  </button>
                </div>

                
                <div className="mb-8 border-t border-[#eae6e6]">
                  <div className="border-b border-[#eae6e6] bg-[#fdfcfc]">
                    <button
                      onClick={() => setPromoOpen(!promoOpen)}
                      className="flex w-full items-center justify-between px-4 py-4 text-[13px] text-[#340c0c] hover:bg-[#f9f8f6]  "
                    >
                      <span className="flex items-center gap-2">
                        <Tag size={18} strokeWidth={1.2} />
                        Apply a promo code
                      </span>
                      {promoOpen ? (
                        <ChevronUp size={16} strokeWidth={1.5} />
                      ) : (
                        <ChevronDown size={16} strokeWidth={1.5} />
                      )}
                    </button>
                    {promoOpen && (
                      <div className="p-4 bg-white">
                        <div className="flex border border-[#340c0c] h-12">
                          <input
                            type="text"
                            placeholder="Enter code"
                            value={promoInput}
                            onChange={(e) => setPromoInput(e.target.value)}
                            className="flex-1 bg-transparent px-4 text-[14px] outline-none text-[#340c0c] placeholder:text-gray-400"
                          />
                          <button
                            type="button"
                            onClick={handleApplyPromo}
                            className="text-[#340c0c] px-6 text-[12px] font-bold   uppercase hover:bg-[#f9f8f6]   border-l border-[#340c0c]"
                          >
                            APPLY
                          </button>
                        </div>
                        {promo && (
                          <p className="text-xs text-[#340c0c] mt-2">
                            Code <strong>{promo.code}</strong> applied.{" "}
                            <button
                              type="button"
                              onClick={() => {
                                setCouponCode("")
                                setPromoInput("")
                              }}
                              className="underline cursor-pointer"
                            >
                              Remove
                            </button>
                          </p>
                        )}
                        {promoError && <p className="text-xs text-red-700 mt-2">{promoError}</p>}
                      </div>
                    )}
                  </div>

                  <div className="border-b border-[#eae6e6] bg-[#fdfcfc]">
                    <button
                      onClick={() => setGiftOpen(!giftOpen)}
                      className="flex w-full items-center justify-between px-4 py-4 text-[13px] text-[#340c0c] hover:bg-[#f9f8f6]  "
                    >
                      <span className="flex items-center gap-2">
                        <Tag size={18} strokeWidth={1.2} />
                        Apply a gift card
                      </span>
                      {giftOpen ? (
                        <ChevronUp size={16} strokeWidth={1.5} />
                      ) : (
                        <ChevronDown size={16} strokeWidth={1.5} />
                      )}
                    </button>
                    {giftOpen && (
                      <div className="p-4 bg-white">
                        <div className="flex border border-[#340c0c] h-12">
                          <input
                            type="text"
                            placeholder="Enter gift card"
                            className="flex-1 bg-transparent px-4 text-[14px] outline-none text-[#340c0c] placeholder:text-gray-400"
                          />
                          <button
                            type="button"
                            onClick={() => setGiftMessage("Gift cards are coming soon. Use a promo code instead.")}
                            className="text-[#340c0c] px-6 text-[12px] font-bold   uppercase hover:bg-[#f9f8f6]   border-l border-[#340c0c]"
                          >
                            APPLY
                          </button>
                        </div>
                        {giftMessage && <p className="text-xs text-[#6e1e2d] mt-2">{giftMessage}</p>}
                      </div>
                    )}
                  </div>
                </div>

                
                <div className="flex flex-col  gap-4 text-[13px] text-[#555] mb-6">
                  <div className="flex justify-between font-bold text-[#340c0c]">
                    <span className="uppercase  ">
                      Subtotal ({totalItems} items)
                    </span>
                    <span>{formatPrice(totalPrice, selectedCountry)}</span>
                  </div>
                  {promo && discount > 0 && (
                    <div className="flex justify-between text-[#340c0c]">
                      <span>Promo ({promo.code})</span>
                      <span>-{formatPrice(discount, selectedCountry)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center uppercase  ">
                    <span>
                      <span className="normal-case text-[11px]">
                        (Free over {formatPrice(FREE_SHIPPING_THRESHOLD_GBP, selectedCountry)})
                      </span>
                    </span>
                    <span>
                      TBD
                    </span>
                  </div>
                </div>

                
                <div className="flex justify-between items-end text-[#340c0c] mb-6 border-t border-[#eae6e6] pt-4">
                  <span className="font-optima   uppercase text-xl font-bold">
                    Total
                  </span>
                  <span className="text-[22px] font-optima font-bold">
                    
                    {formatPrice(totalAfterDiscount, selectedCountry)}
                  </span>
                </div>

                
                <div className="bg-[#fcf1f1] p-5 flex gap-4      mb-6 border border-[#fae6e6]">
                  <div className="flex -gap-2">
                    <div className="w-6 h-8 bg-[#cd8c7c] rotate-[-10deg] border border-white" />
                    <div className="w-6 h-8 bg-[#cd8c7c] rotate-[10deg] border border-white" />
                  </div>
                  <div>
                    <h4 className="text-[#340c0c] font-optima text-[15px] uppercase  mb-1">
                      2 Free Samples with every order!
                    </h4>
                    <p className="text-[#856d6d] text-[12px]">
                      Choose 2 free samples at checkout! Including Charlotte's
                      Fragrance, Skincare & Makeup!
                    </p>
                  </div>
                </div>

                
                <div className="flex flex-col  gap-3 ">
                  <button
                    onClick={handleOpenCheckout}
                    className="w-full bg-[#340c0c] text-white py-4 px-4 uppercase text-[13px] font-bold hover:bg-[#2d0a0a] transition-all flex justify-center items-center group shadow-md hover:shadow-lg cursor-pointer"
                  >
                    <Lock
                      size={16}
                      strokeWidth={1.5}
                      className="mr-3 opacity-80 group-hover:opacity-100   "
                    />
                    <span>
                      Checkout | {formatPrice(totalAfterDiscount, selectedCountry)}
                    </span>
                  </button>
                  <button type="button" disabled title="Coming soon" className="w-full bg-white border border-[#d6cece] py-3 flex justify-center items-center shadow-sm opacity-50 cursor-not-allowed">
                    <img
                      src="/assets/img/Google_Pay_Logo.svg"
                      alt="Google Pay"
                      className="h-[22px]"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {checkoutOpen && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white w-full max-w-[480px] p-6 md:p-8 shadow-2xl relative">
            <button
              onClick={() => setCheckoutOpen(false)}
              className="absolute right-4 top-4 text-[#340c0c] hover:opacity-70 cursor-pointer"
              aria-label="Close checkout"
            >
              <X size={22} />
            </button>

            {createdOrder ? (
              <div>
                <h2 className="font-optima text-2xl uppercase text-[#340c0c] mb-2">
                  Order #{createdOrder.id}
                </h2>
                <p className="text-sm text-[#555] mb-4">
                  Status:{" "}
                  <strong className="text-[#340c0c] uppercase">
                    {createdOrder.status}
                  </strong>
                </p>
                <div className="border-t border-b border-[#eae6e6] py-3 mb-4 text-sm flex flex-col gap-1.5 text-[#340c0c]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatPrice((createdOrder.subtotalCents || 0) / 100, selectedCountry)}</span>
                  </div>
                  {createdOrder.discountCents > 0 && (
                    <div className="flex justify-between">
                      <span>Coupon discount</span>
                      <span>-{formatPrice(createdOrder.discountCents / 100, selectedCountry)}</span>
                    </div>
                  )}
                  {createdOrder.loyaltyDiscountCents > 0 && (
                    <div className="flex justify-between">
                      <span>Loyalty coins ({createdOrder.coinsUsed})</span>
                      <span>-{formatPrice(createdOrder.loyaltyDiscountCents / 100, selectedCountry)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>
                      {createdOrder.shippingCents === 0
                        ? "FREE"
                        : formatPrice((createdOrder.shippingCents || 0) / 100, selectedCountry)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-1 border-t border-[#f1ecec]">
                    <span>Total</span>
                    <span>{formatPrice((createdOrder.totalCents || 0) / 100, selectedCountry)}</span>
                  </div>
                </div>
                {checkoutError && (
                  <p className="text-xs text-[#6e1e2d] bg-[#fde8e0] p-2.5 mb-3">
                    {checkoutError}
                  </p>
                )}
                {createdOrder.status === "PENDING" ? (
                  <button
                    onClick={handlePayCreatedOrder}
                    disabled={checkoutSubmitting}
                    className="w-full bg-[#340c0c] text-white py-3.5 uppercase text-xs font-bold tracking-widest hover:bg-[#1e0505] cursor-pointer disabled:opacity-60"
                  >
                    {checkoutSubmitting ? "PROCESSING..." : "PAY NOW"}
                  </button>
                ) : (
                  <button
                    onClick={() => setCheckoutOpen(false)}
                    className="w-full bg-[#340c0c] text-white py-3.5 uppercase text-xs font-bold tracking-widest hover:bg-[#1e0505] cursor-pointer"
                  >
                    DONE
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="flex flex-col gap-3.5">
                <h2 className="font-optima text-xl uppercase text-[#340c0c] mb-1">
                  Shipping Address
                </h2>
                {savedAddresses.length > 0 && (
                  <select
                    defaultValue=""
                    onChange={(e) => applySavedAddress(e.target.value)}
                    className="border border-[#d6cece] px-3 py-2.5 text-sm outline-none focus:border-[#340c0c] bg-white"
                  >
                    <option value="">Use a saved address</option>
                    {savedAddresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.fullName}, {a.line1}, {a.city}
                        {a.isDefault ? " (default)" : ""}
                      </option>
                    ))}
                  </select>
                )}
                {checkoutError && (
                  <p className="text-xs text-[#6e1e2d] bg-[#fde8e0] p-2.5">
                    {checkoutError}
                  </p>
                )}
                <input
                  type="text"
                  placeholder="Full name *"
                  value={shippingAddress.fullName}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                  required
                  className="border border-[#d6cece] px-3 py-2.5 text-sm outline-none focus:border-[#340c0c]"
                />
                <input
                  type="text"
                  placeholder="Address line 1 *"
                  value={shippingAddress.line1}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, line1: e.target.value })}
                  required
                  className="border border-[#d6cece] px-3 py-2.5 text-sm outline-none focus:border-[#340c0c]"
                />
                <input
                  type="text"
                  placeholder="Address line 2 (optional)"
                  value={shippingAddress.line2}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, line2: e.target.value })}
                  className="border border-[#d6cece] px-3 py-2.5 text-sm outline-none focus:border-[#340c0c]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="City *"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    required
                    className="border border-[#d6cece] px-3 py-2.5 text-sm outline-none focus:border-[#340c0c]"
                  />
                  <input
                    type="text"
                    placeholder="Postal code *"
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                    required
                    className="border border-[#d6cece] px-3 py-2.5 text-sm outline-none focus:border-[#340c0c]"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Country *"
                  value={shippingAddress.country}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                  required
                  className="border border-[#d6cece] px-3 py-2.5 text-sm outline-none focus:border-[#340c0c]"
                />
                <label className="flex items-center gap-2 text-xs text-[#340c0c]">
                  <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
                  Save this address for next time
                </label>
                {loyalty && loyalty.coinBalance >= 150 && (
                  <div className="text-xs text-[#340c0c] border border-[#eae6e6] p-3">
                    <p className="font-bold uppercase mb-2">Use loyalty coins ({loyalty.coinBalance} available)</p>
                    <div className="flex flex-wrap gap-3">
                      <label className="flex items-center gap-1.5">
                        <input type="radio" name="coins" checked={coinChoice === 0} onChange={() => setCoinChoice(0)} />
                        None
                      </label>
                      {COIN_OPTIONS.filter((o) => loyalty.coinBalance >= o.coins).map((o) => (
                        <label key={o.coins} className="flex items-center gap-1.5">
                          <input type="radio" name="coins" checked={coinChoice === o.coins} onChange={() => setCoinChoice(o.coins)} />
                          {o.coins} coins = {formatPrice(o.off, selectedCountry)} off
                        </label>
                      ))}
                    </div>
                  </div>
                )}
                {promo && (
                  <p className="text-xs text-[#340c0c]">
                    Promo code <strong>{promo.code}</strong> will be applied.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={checkoutSubmitting}
                  className="w-full bg-[#340c0c] text-white py-3.5 uppercase text-xs font-bold tracking-widest hover:bg-[#1e0505] cursor-pointer disabled:opacity-60 mt-2"
                >
                  {checkoutSubmitting ? "PLACING ORDER..." : "PLACE ORDER"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default BasketDetail
