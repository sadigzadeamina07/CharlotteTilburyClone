import React, { useEffect, useState } from "react"
import { useAuth } from "../Context/AuthContext"
import { useProduct } from "../Context/DataContext"
import { api, getApiErrorMessage } from "../api/client"

const IMG = "/assets/img/Loyalty"

// Backend səviyyələri (sentlə): SILVER 150.00, ROSE_GOLD 400.00
const TIERS = [
  { key: "BASE", name: "Bronze", min: 0 },
  { key: "SILVER", name: "Silver", min: 15000 },
  { key: "ROSE_GOLD", name: "Rose Gold", min: 40000 },
]

const REWARDS = [
  { img: "reward-15", title: "A magical 15% off your first order", text: "Free ground shipping" },
  { img: "reward-lips", title: "A free Pillow Talk glossy lip duo", text: "With your next order over 100" },
]

const TX_LABEL = { EARN: "Earned", REDEEM: "Used", REFUND: "Refunded" }

export default function Loyalty() {
  const { user, isAuthenticated, setIsAccountOpen } = useAuth()
  const { formatPrice, selectedCountry } = useProduct()
  const [data, setData] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [error, setError] = useState("")

  useEffect(() => {
    if (!isAuthenticated) {
      setData(null)
      setTransactions([])
      return
    }
    // səviyyə və coin hesabı backend-dən gəlir (GET /loyalty), burada hesablanmır
    Promise.all([api.get("/loyalty"), api.get("/loyalty/transactions", { params: { limit: 5 } })])
      .then(([summary, tx]) => {
        setData(summary.data?.data)
        setTransactions(tx.data?.data || [])
      })
      .catch((err) => setError(getApiErrorMessage(err)))
  }, [isAuthenticated])

  const spent = data?.spentLast365Cents ?? 0
  const coins = data?.coinBalance ?? 0
  const levelIndex = Math.max(0, TIERS.findIndex((t) => t.key === data?.tier))
  const tier = TIERS[levelIndex]
  const next = TIERS[levelIndex + 1]
  const progress = next ? ((spent - tier.min) / (next.min - tier.min)) * 100 : 100

  return (
    <main className="max-w-[1280px] mx-auto text-[#6e2132] font-helveticaN">
      <section
        className="grid gap-6 items-center p-4 md:grid-cols-2 md:p-10 bg-cover bg-center"
        style={{ backgroundImage: `url(${IMG}/bg.webp)` }}
      >
        <img src={`${IMG}/logo.webp`} alt="Charlotte's Darlings Loyalty Club" className="w-full max-w-[420px] mx-auto" />

        <div className="w-full max-w-[425px] mx-auto flex flex-col gap-5">
          <div
            className="aspect-[17/10] rounded-2xl bg-cover bg-center shadow-[0_0_14px_rgba(110,33,50,0.6)] flex flex-col justify-center gap-1 px-6 font-bold uppercase"
            style={{ backgroundImage: `url(${IMG}/card.webp)` }}
          >
            <p className="text-2xl mb-4">{user?.firstName || "Darling"}</p>
            <p>{tier.name}</p>
            <p className="text-2xl">{coins}</p>
            <p>Loyalty coins</p>
          </div>

          <div className="bg-white rounded-2xl p-5 text-[#333]">
            {isAuthenticated ? (
              <>
                <p>
                  {next
                    ? `Spend ${formatPrice((data?.nextTier?.remainingCents ?? next.min - spent) / 100, selectedCountry)} more to reach ${next.name}`
                    : "You have reached the top level!"}
                </p>
                <div className="h-2.5 my-3 rounded-full bg-[#eae6e6] overflow-hidden">
                  <div className="h-full bg-[#6e2132]" style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
                </div>
                <div className="flex justify-between text-sm">
                  <span>{tier.name}</span>
                  <span>{next?.name}</span>
                </div>
                {data?.freeShipping && (
                  <p className="text-sm font-bold mt-3">Free shipping on all your orders</p>
                )}
              </>
            ) : (
              <button onClick={() => setIsAccountOpen(true)} className="underline font-bold cursor-pointer">
                Log in to see your coins
              </button>
            )}
            {error && <p className="text-sm text-red-700 mt-2">{error}</p>}
          </div>
        </div>
      </section>

      {isAuthenticated && transactions.length > 0 && (
        <section className="bg-white p-4 md:p-6">
          <h2 className="text-2xl font-bold uppercase mb-4">Recent activity</h2>
          <ul className="flex flex-col divide-y divide-[#eae6e6] max-w-[560px]">
            {transactions.map((t) => (
              <li key={t.id} className="flex justify-between py-2 text-sm">
                <span>
                  {TX_LABEL[t.type] || t.type}
                  {t.orderId ? ` · Order #${t.orderId}` : ""}
                </span>
                <span className="font-bold">
                  {t.coins > 0 ? "+" : ""}
                  {t.coins} coins
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-[#f5f5f5] p-4 md:p-6">
        <h2 className="text-2xl font-bold uppercase mb-4">Your rewards</h2>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {REWARDS.map((r) => (
            <article key={r.img} className="bg-white p-5 flex flex-col justify-between gap-4">
              <div className="flex gap-4">
                <img src={`${IMG}/${r.img}.webp`} alt="" loading="lazy" className="w-[88px] h-[88px] object-cover" />
                <div>
                  <h3 className="font-bold uppercase">{r.title}</h3>
                  <p className="text-sm text-[#333]">{r.text}</p>
                </div>
              </div>
              <button disabled className="bg-[#340c0c] text-white py-3 font-bold uppercase opacity-50">
                Coming soon
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
