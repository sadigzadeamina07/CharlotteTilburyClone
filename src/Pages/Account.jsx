import React, { useCallback, useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { Package, User, Lock, Heart, LogOut, Eye, EyeOff } from "lucide-react"
import { useAuth } from "../Context/AuthContext"
import { useProduct } from "../Context/DataContext"
import { api, getApiErrorMessage } from "../api/client"
import Loyalty from "./Loyalty"

const input = "w-full border border-[#d6cece] px-4 py-3 outline-none focus:border-[#340c0c]"
const button = "w-full border border-[#340c0c] py-3 uppercase cursor-pointer hover:bg-[#340c0c] hover:text-white"
const link = "flex items-center gap-4 py-3 text-left cursor-pointer hover:underline"

// şifrə sahəsi + göz düyməsi (göstər/gizlət)
function PasswordInput({ name, minLength }) {
  const [show, setShow] = useState(false)
  return (
    <span className="relative block">
      <input type={show ? "text" : "password"} name={name} required minLength={minLength} className={`${input} pr-12`} />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
      >
        {show ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
      </button>
    </span>
  )
}

export default function Account() {
  const { user, isAuthenticated, authLoading, setIsAccountOpen, logout, updateProfile, changePassword } = useAuth()
  const { formatPrice, selectedCountry } = useProduct()
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") || "account"
  // view URL-də saxlanır (?view=orders), refresh-də itmir
  const rawView = params.get("view")
  const view = ["details", "orders", "password"].includes(rawView) ? rawView : "details"
  const [message, setMessage] = useState("")
  const [orders, setOrders] = useState([])

  const loadOrders = useCallback(
    () =>
      api
        .get("/orders", { params: { limit: 20 } })
        .then((res) => setOrders(res.data.data))
        .catch((err) => setMessage(getApiErrorMessage(err))),
    [],
  )

  useEffect(() => {
    if (isAuthenticated && view === "orders") loadOrders()
  }, [isAuthenticated, view, loadOrders])

  const run = async (action, success) => {
    setMessage("")
    try {
      await action()
      setMessage(success)
    } catch (err) {
      setMessage(getApiErrorMessage(err))
    }
  }

  const submit = (action, success) => (e) => {
    e.preventDefault()
    const form = e.target
    run(async () => {
      await action(Object.fromEntries(new FormData(form)))
      if (view === "password") form.reset()
    }, success)
  }

  const show = (next) => {
    const nextParams = new URLSearchParams(params)
    nextParams.set("view", next)
    setParams(nextParams, { replace: true })
    setMessage("")
  }

  if (authLoading) return <main className="min-h-screen" />

  if (!isAuthenticated)
    return (
      <main className="min-h-[50vh] flex items-center justify-center">
        <button onClick={() => setIsAccountOpen(true)} className="underline font-bold cursor-pointer">
          Log in to see your account
        </button>
      </main>
    )

  return (
    <main className="text-[#340c0c]">
      <nav className="bg-[#f5f3f4] flex justify-center gap-10 pt-6 font-helveticaN uppercase">
        {["account", "loyalty"].map((t) => (
          <button
            key={t}
            onClick={() => setParams({ tab: t })}
            className={`px-6 pb-3 border-b-2 uppercase cursor-pointer ${tab === t ? "border-[#a03050] text-[#a03050]" : "border-transparent"}`}
          >
            {t}
          </button>
        ))}
      </nav>

      {tab === "loyalty" ? (
        <Loyalty />
      ) : (
        <div className="max-w-[1300px] mx-auto px-4 py-8 grid gap-10 md:grid-cols-[400px_1fr] md:gap-[140px]">
          <aside className="flex flex-col">
            <button onClick={() => show("orders")} className="border border-[#d6cece] p-4 mb-6 text-left cursor-pointer">
              <span className="flex items-center gap-3 text-xl font-bold uppercase">
                <Package strokeWidth={1} /> Orders
              </span>
              <span className="block mt-2">View your order history</span>
            </button>
            <h3 className="font-bold uppercase mb-2">Account settings</h3>
            <button onClick={() => show("details")} className={link}>
              <User strokeWidth={1} /> Your details
            </button>
            <button onClick={() => show("password")} className={link}>
              <Lock strokeWidth={1} /> Change password
            </button>
            <h3 className="font-bold uppercase mt-6 mb-2">All about you</h3>
            <Link to="/wishlist" className={link}>
              <Heart strokeWidth={1} /> Your wishlist
            </Link>
            <button onClick={logout} className={link}>
              <LogOut strokeWidth={1} /> Sign out
            </button>
          </aside>

          <section className="max-w-[700px] w-full">
            {message && <p className="bg-[#fde8e0] p-3 mb-4">{message}</p>}

            {view === "details" && (
              <form
                onSubmit={submit(updateProfile, "Profile updated.")}
                className="flex flex-col gap-5"
              >
                <h2 className="text-2xl font-bold uppercase">Your details</h2>
                <div>
                  <p>Email Address</p>
                  <p className="mt-2">{user.email}</p>
                </div>
                <label>
                  First name (required)
                  <input name="firstName" defaultValue={user.firstName} required className={input} />
                </label>
                <label>
                  Last name (required)
                  <input name="lastName" defaultValue={user.lastName} required className={input} />
                </label>
                <button className={button}>Save details</button>
              </form>
            )}

            {view === "password" && (
              <form onSubmit={submit(changePassword, "Password changed.")} className="flex flex-col gap-5">
                <h2 className="text-2xl font-bold uppercase">Change password</h2>
                <p>10+ characters with a number, uppercase, lowercase and special character.</p>
                <label>
                  Current password
                  <PasswordInput name="currentPassword" />
                </label>
                <label>
                  New password
                  <PasswordInput name="newPassword" minLength={10} />
                </label>
                <button className={button}>Update password</button>
              </form>
            )}

            {view === "orders" && (
              <div className="flex flex-col gap-4">
                <h2 className="text-2xl font-bold uppercase">Your orders</h2>
                {orders.length === 0 && <p>You haven't placed any orders yet.</p>}
                {orders.map((order) => (
                  <article key={order.id} className="border border-[#eae6e6] p-4">
                    <p className="font-bold">
                      Order #{order.id} · {order.status}
                    </p>
                    <p>Total: {formatPrice(order.totalCents / 100, selectedCountry)}</p>
                    {order.status === "PENDING" && (
                      <div className="flex gap-3 mt-3">
                        {["pay", "cancel"].map((action) => (
                          <button
                            key={action}
                            className={button}
                            onClick={() =>
                              run(async () => {
                                await api.post(`/orders/${order.id}/${action}`)
                                await loadOrders()
                              }, "Order updated.")
                            }
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
