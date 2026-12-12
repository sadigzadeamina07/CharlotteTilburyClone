import React, { useEffect, useState } from "react"
import { useProduct } from "../Context/DataContext"
import { useBasket } from "../Context/BasketContext"
import { api } from "../api/client"
import GiftCardImage from "../Component/GiftCardImage"

const DETAILS_KEY = "ct_gift_details"

// alıcı məlumatı backend-də saxlanmır: productId üzrə brauzerdə saxlanır, səbətdə göstərilir
function saveGiftDetails(productId, details) {
  try {
    const all = JSON.parse(localStorage.getItem(DETAILS_KEY) || "{}")
    all[productId] = details
    localStorage.setItem(DETAILS_KEY, JSON.stringify(all))
  } catch {
    // ignore storage errors
  }
}

const IMG = "/assets/img/egift"
// Dəyərlər GBP ilə (formatPrice seçilmiş ölkənin valyutasına çevirir)
const VALUES = [10, 25, 50, 75, 100]
const MAX_MESSAGE = 250
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const todayStr = () => new Date().toISOString().slice(0, 10)

const inputCls = "w-full h-[55px] border border-[#c9c9c9] px-4 bg-white outline-none focus:border-[#340c0c]"

export default function EGiftCard() {
  const { formatPrice, selectedCountry } = useProduct()
  const { addToBasket } = useBasket()
  const [giftProducts, setGiftProducts] = useState([]) // backend-dəki "eGift Card £X" məhsulları
  const [addError, setAddError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    value: 25,
    recipientName: "",
    recipientEmail: "",
    sendMode: "now",
    sendDate: "",
    message: "",
  })
  const [touched, setTouched] = useState(false)
  const [added, setAdded] = useState(null)

  useEffect(() => {
    api
      .get("/products", { params: { search: "eGift Card", limit: 50 } })
      .then((res) => setGiftProducts(res.data?.data || []))
      .catch(() => setGiftProducts([]))
  }, [])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const errors = {}
  if (form.recipientName.trim().length < 2) errors.recipientName = "Enter the recipient's name"
  if (!EMAIL_RE.test(form.recipientEmail.trim())) errors.recipientEmail = "Enter a valid email address"
  if (form.sendMode === "later" && (!form.sendDate || form.sendDate < todayStr()))
    errors.sendDate = "Choose a date from today onwards"
  if (!form.message.trim()) errors.message = "Write a gift message"

  const isValid = Object.keys(errors).length === 0
  const show = (key) => touched && errors[key]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched(true)
    setAddError("")
    if (!isValid) return
    // backend məhsulu: price sentlə (25 GBP = 2500)
    const product = giftProducts.find((p) => p.price === form.value * 100)
    if (!product) {
      setAddError("eGift cards are not available right now")
      return
    }
    setSubmitting(true)
    try {
      const giftDetails = {
        recipientName: form.recipientName.trim(),
        recipientEmail: form.recipientEmail.trim(),
        sendDate: form.sendMode === "later" ? form.sendDate : "",
        message: form.message.trim(),
      }
      saveGiftDetails(product.id, giftDetails)
      // gözləmirik: səbət dərhal yenilənir, backend sinxronu arxa planda gedir
      addToBasket({
        id: `egift-${product.id}`,
        backendId: product.id,
        isGiftCard: true,
        giftDetails,
        title: product.name,
        subtitle: `For ${giftDetails.recipientName}`,
        price: form.value,
        stock: product.stock,
        images: { main: `${IMG}/card-blank.webp`, hover: `${IMG}/card-blank.webp` },
      })
      setAdded({ ...form })
      setForm({ value: 25, recipientName: "", recipientEmail: "", sendMode: "now", sendDate: "", message: "" })
      setTouched(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="text-[#340c0c] font-helveticaN">
      <div
        className="bg-cover bg-center md:py-16 md:px-4"
        style={{ backgroundImage: `url(${IMG}/header.jpg)` }}
      >
        <div className="md:hidden">
          <img src={`${IMG}/header.jpg`} alt="Charlotte Tilbury gift boxes" className="w-full h-[220px] object-cover" />
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white max-w-[680px] mx-auto px-5 py-8 md:px-10 md:py-12 flex flex-col gap-6"
        >
          <GiftCardImage label={formatPrice(form.value, selectedCountry)} className="w-full max-w-[360px] mx-auto" />

          <div>
            <h1 className="text-4xl uppercase">eGift Card</h1>
            <p className="text-lg">The Perfect gift for any make up lover</p>
          </div>

          {addError && <p className="bg-[#fbe9e4] p-4 text-sm text-red-700">{addError}</p>}
          {added && (
            <p role="status" className="bg-[#fbe9e4] p-4 text-sm">
              eGift card ({formatPrice(added.value, selectedCountry)}) for {added.recipientName} was added to your bag.
            </p>
          )}

          <label className="flex flex-col gap-2 font-bold">
            eGift Card Value
            <select value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: Number(e.target.value) }))} className={`${inputCls} max-w-[330px] font-normal`}>
              {VALUES.map((v) => (
                <option key={v} value={v}>
                  {formatPrice(v, selectedCountry)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 font-bold">
            <span>
              Recipient Name <span className="font-normal">(required)</span>
            </span>
            <input value={form.recipientName} onChange={set("recipientName")} className={`${inputCls} font-normal`} />
            {show("recipientName") && <span className="text-sm text-red-700 font-normal">{errors.recipientName}</span>}
          </label>

          <label className="flex flex-col gap-2 font-bold">
            <span>
              Recipient Email Address <span className="font-normal">(required)</span>
              <span className="block font-normal">Your eGift card will be sent to this email address</span>
            </span>
            <input type="email" value={form.recipientEmail} onChange={set("recipientEmail")} className={`${inputCls} font-normal`} />
            {show("recipientEmail") && <span className="text-sm text-red-700 font-normal">{errors.recipientEmail}</span>}
          </label>

          <fieldset className="flex flex-col gap-4">
            <legend className="font-bold text-lg">Schedule Delivery Date*</legend>
            <p className="-mt-2">Choose when you'd like to send the email</p>
            {[
              { key: "now", title: "Send now", text: "Recipient will receive instantly upon order confirmation" },
              { key: "later", title: "Send later", text: "Recipient will receive after 9am on the below date" },
            ].map((o) => (
              <label key={o.key} className="flex items-start gap-4 cursor-pointer">
                <input
                  type="radio"
                  name="sendMode"
                  value={o.key}
                  checked={form.sendMode === o.key}
                  onChange={set("sendMode")}
                  className="mt-1 w-5 h-5 accent-[#340c0c]"
                />
                <span>
                  <span className="block font-bold text-lg">{o.title}</span>
                  {o.text}
                </span>
              </label>
            ))}
            <input
              type="date"
              min={todayStr()}
              value={form.sendDate}
              onChange={set("sendDate")}
              disabled={form.sendMode !== "later"}
              className={`${inputCls} disabled:bg-[#f5f5f5] disabled:text-[#999]`}
            />
            {form.sendMode === "later" && show("sendDate") && <span className="text-sm text-red-700">{errors.sendDate}</span>}
          </fieldset>

          <label className="flex flex-col gap-2 font-bold">
            <span>
              Gift Message <span className="font-normal">(required)</span>
              <span className="block font-normal">This will be emailed to the recipient with their eGift card.</span>
            </span>
            <div className="relative">
              <textarea
                value={form.message}
                maxLength={MAX_MESSAGE}
                onChange={set("message")}
                className="w-full h-[165px] bg-[#f5f5f5] p-4 outline-none resize-none font-normal"
              />
              <span className="absolute right-3 bottom-2 text-xs font-normal">
                {form.message.length}/{MAX_MESSAGE}
              </span>
            </div>
            {show("message") && <span className="text-sm text-red-700 font-normal">{errors.message}</span>}
          </label>

          <button
            type="submit"
            disabled={!isValid || submitting}
            className="self-center w-full max-w-[445px] h-[55px] bg-[#340c0c] text-white uppercase font-bold tracking-wide disabled:bg-[#f0f0f0] disabled:text-[#999] disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? "Adding..." : "Add to bag"}
          </button>

          <p className="text-center text-sm">
            <b>Please Note:</b> eGift cards are ONLY redeemable online on charlottetilbury.com/uk and at our Charlotte
            Tilbury stores in Covent Garden, Carnaby Street, Liverpool, Glasgow, Brighton and Westfield White City
          </p>
        </form>
      </div>
    </main>
  )
}
