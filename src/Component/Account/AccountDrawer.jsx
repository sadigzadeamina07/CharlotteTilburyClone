import React, { useEffect, useState, useCallback } from "react"
import { X, Coins, TrendingUp, Sparkles, Gift, Eye, EyeOff, LogOut, Package, User as UserIcon, Lock, CheckCircle2 } from "lucide-react"
import { Link, useNavigate, useLocation } from "react-router"
import { useAuth } from "../../Context/AuthContext"
import { useProduct } from "../../Context/DataContext"
import { api, getApiErrorMessage } from "../../api/client"

export default function AccountDrawer() {
  const {
    user,
    isAuthenticated,
    isAccountOpen,
    setIsAccountOpen,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
  } = useAuth()
  const { selectedCountry, formatPrice, refreshProducts } = useProduct()

  // Guest auth views: "email" | "login" | "register"
  const [authStep, setAuthStep] = useState("email")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  // Logged-in tabs: "profile" | "orders" | "security"
  const [activeTab, setActiveTab] = useState("profile")
  const [profileFirst, setProfileFirst] = useState("")
  const [profileLast, setProfileLast] = useState("")
  const [statusMsg, setStatusMsg] = useState("")

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")

  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [orderActionId, setOrderActionId] = useState(null)

  useEffect(() => {
    if (user) {
      setProfileFirst(user.firstName || "")
      setProfileLast(user.lastName || "")
    }
  }, [user])

  useEffect(() => {
    if (!isAccountOpen) {
      setErrorMsg("")
      setStatusMsg("")
    }
  }, [isAccountOpen])

  const loadOrders = useCallback(async () => {
    if (!isAuthenticated) return
    setOrdersLoading(true)
    setErrorMsg("")
    try {
      const res = await api.get("/orders", { params: { limit: 20 } })
      setOrders(res.data?.data || [])
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, "Failed to load orders"))
    } finally {
      setOrdersLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (isAccountOpen && isAuthenticated && activeTab === "orders") {
      loadOrders()
    }
  }, [isAccountOpen, isAuthenticated, activeTab, loadOrders])

  const handleClose = () => setIsAccountOpen(false)

  // login-dən sonra panel bağlanır və Account səhifəsi açılır (səbətdə qalır)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useEffect(() => {
    if (!isAccountOpen || !isAuthenticated) return
    setIsAccountOpen(false)
    if (pathname !== "/basket") navigate("/account")
  }, [isAccountOpen, isAuthenticated, pathname, navigate, setIsAccountOpen])

  const handleEmailContinue = (e) => {
    e.preventDefault()
    setErrorMsg("")
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.")
      return
    }
    setAuthStep("login")
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setErrorMsg("")
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      setPassword("")
      setAuthStep("email")
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, "Invalid email or password"))
    } finally {
      setSubmitting(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setErrorMsg("")
    setSubmitting(true)
    try {
      await register({
        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        password,
      })
      setPassword("")
      setFirstName("")
      setLastName("")
      setAuthStep("email")
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, "Could not create account"))
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setErrorMsg("")
    setStatusMsg("")
    setSubmitting(true)
    try {
      await updateProfile({
        firstName: profileFirst.trim(),
        lastName: profileLast.trim(),
      })
      setStatusMsg("Profile updated successfully.")
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, "Failed to update profile"))
    } finally {
      setSubmitting(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setErrorMsg("")
    setStatusMsg("")
    setSubmitting(true)
    try {
      await changePassword({ currentPassword, newPassword })
      setCurrentPassword("")
      setNewPassword("")
      setStatusMsg("Password changed successfully.")
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, "Failed to change password"))
    } finally {
      setSubmitting(false)
    }
  }

  const handleOrderAction = async (orderId, action) => {
    setOrderActionId(orderId)
    setErrorMsg("")
    try {
      await api.post(`/orders/${orderId}/${action}`)
      await loadOrders()
      if (action === "cancel") {
        refreshProducts()
      }
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, `Failed to ${action} order`))
    } finally {
      setOrderActionId(null)
    }
  }

  return (
    <>
      {isAccountOpen && (
        <div className="fixed inset-0 z-[500]" onClick={handleClose}>
          <div className="absolute inset-0 bg-black/30 transition-opacity duration-300" />
        </div>
      )}

      <div
        className={`fixed top-0 right-0 h-full w-full max-w-[420px] bg-white z-[501] shadow-[-4px_0_30px_rgba(0,0,0,0.15)] transform transition-transform duration-400 ease-in-out ${
          isAccountOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex justify-between items-center p-5 border-b border-[#f1ecec]">
            {isAuthenticated ? (
              <div className="flex items-center gap-2 text-[#340c0c]">
                <UserIcon size={18} strokeWidth={1.5} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  {user?.firstName} {user?.lastName}
                </span>
              </div>
            ) : (
              <span />
            )}
            <button
              onClick={handleClose}
              className="cursor-pointer hover:opacity-70 transition-opacity"
              aria-label="Close"
            >
              <X size={24} strokeWidth={1.5} color="#340c0c" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-8 py-6 custom-scrollbar">
            {errorMsg && (
              <div className="mb-4 p-3 bg-[#fde8e0] border border-[#d99b9b] text-[#6e1e2d] text-xs">
                {errorMsg}
              </div>
            )}
            {statusMsg && (
              <div className="mb-4 p-3 bg-[#f1f8f4] border border-[#9fd1b3] text-[#1c5e35] text-xs flex items-center gap-2">
                <CheckCircle2 size={15} />
                <span>{statusMsg}</span>
              </div>
            )}

            {!isAuthenticated ? (
              <>
                <h2 className="font-serif text-[26px] text-[#340c0c] leading-tight mb-2">
                  Join Charlotte&apos;s Darlings!
                </h2>
                <p className="text-[13px] text-[#555] leading-relaxed mb-6">
                  Log in or create an account to unlock magic rewards and earn Loyalty Coins to spend on exclusive Tilbury treats!
                </p>

                <Link to="/loyalty" onClick={handleClose} className="block mb-4 text-center text-xs font-bold uppercase underline text-[#340c0c]">
                  My Loyalty Club
                </Link>
                <div className="flex border-b border-[#eae6e6] mb-6 text-xs font-bold uppercase tracking-wider">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthStep("login")
                      setErrorMsg("")
                    }}
                    className={`flex-1 pb-2.5 cursor-pointer border-b-2 transition-colors ${
                      authStep === "login" || authStep === "email"
                        ? "border-[#340c0c] text-[#340c0c]"
                        : "border-transparent text-[#856d6d]"
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthStep("register")
                      setErrorMsg("")
                    }}
                    className={`flex-1 pb-2.5 cursor-pointer border-b-2 transition-colors ${
                      authStep === "register"
                        ? "border-[#340c0c] text-[#340c0c]"
                        : "border-transparent text-[#856d6d]"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                {authStep === "email" && (
                  <form onSubmit={handleEmailContinue}>
                    <div className="mb-5">
                      <label className="block text-[12px] font-bold text-[#340c0c] mb-2 uppercase tracking-wide">
                        Email address <span className="font-normal text-[#856d6d]">(required)</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full border border-[#d6cece] px-4 py-3 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c] transition-colors rounded-none bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className={`w-full py-3.5 text-[13px] font-bold uppercase tracking-[0.15em] transition-colors cursor-pointer text-white ${
                        email.trim() ? "bg-[#340c0c] hover:bg-[#1e0505]" : "bg-[#c5b9b0] hover:bg-[#b0a49b]"
                      }`}
                    >
                      CONTINUE
                    </button>
                  </form>
                )}

                {authStep === "login" && (
                  <form onSubmit={handleLogin}>
                    <div className="mb-4">
                      <label className="block text-[12px] font-bold text-[#340c0c] mb-2 uppercase tracking-wide">
                        Email address <span className="font-normal text-[#856d6d]">(required)</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full border border-[#d6cece] px-4 py-3 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c] transition-colors rounded-none bg-white"
                      />
                    </div>
                    <div className="mb-5">
                      <label className="block text-[12px] font-bold text-[#340c0c] mb-2 uppercase tracking-wide">
                        Password <span className="font-normal text-[#856d6d]">(required)</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="w-full border border-[#d6cece] px-4 py-3 pr-10 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c] transition-colors rounded-none bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#856d6d] hover:text-[#340c0c]"
                        >
                          {showPassword ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
                        </button>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#340c0c] hover:bg-[#1e0505] disabled:opacity-60 text-white py-3.5 text-[13px] font-bold uppercase tracking-[0.15em] transition-colors cursor-pointer"
                    >
                      {submitting ? "SIGNING IN..." : "LOG IN"}
                    </button>
                    <p className="text-center text-xs text-[#666] mt-4">
                      New to Charlotte Tilbury?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthStep("register")
                          setErrorMsg("")
                        }}
                        className="underline font-bold text-[#340c0c] cursor-pointer"
                      >
                        Create account
                      </button>
                    </p>
                  </form>
                )}

                {authStep === "register" && (
                  <form onSubmit={handleRegister}>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <label className="block text-[11px] font-bold text-[#340c0c] mb-1.5 uppercase tracking-wide">
                          First name *
                        </label>
                        <input
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          required
                          className="w-full border border-[#d6cece] px-3 py-2.5 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c] rounded-none bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#340c0c] mb-1.5 uppercase tracking-wide">
                          Last name *
                        </label>
                        <input
                          type="text"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          required
                          className="w-full border border-[#d6cece] px-3 py-2.5 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c] rounded-none bg-white"
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-[11px] font-bold text-[#340c0c] mb-1.5 uppercase tracking-wide">
                        Email address *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full border border-[#d6cece] px-3 py-2.5 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c] rounded-none bg-white"
                      />
                    </div>
                    <div className="mb-5">
                      <label className="block text-[11px] font-bold text-[#340c0c] mb-1.5 uppercase tracking-wide">
                        Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="w-full border border-[#d6cece] px-3 py-2.5 pr-10 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c] rounded-none bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#856d6d] hover:text-[#340c0c]"
                        >
                          {showPassword ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
                        </button>
                      </div>
                      <p className="text-[11px] text-[#856d6d] mt-1.5">
                        Min 10 chars, with uppercase, lowercase, number &amp; symbol.
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#340c0c] hover:bg-[#1e0505] disabled:opacity-60 text-white py-3.5 text-[13px] font-bold uppercase tracking-[0.15em] transition-colors cursor-pointer"
                    >
                      {submitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                    </button>
                  </form>
                )}

                <div className="mt-10">
                  <h3 className="font-bold text-[15px] text-[#340c0c] uppercase tracking-wider mb-5">
                    YOUR MAGIC BENEFITS AWAIT
                  </h3>
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start gap-3">
                      <Coins size={20} strokeWidth={1.5} className="text-[#340c0c] shrink-0 mt-0.5" />
                      <span className="text-[13px] text-[#555] leading-relaxed">Earn Loyalty Coins for Tilbury treats</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <TrendingUp size={20} strokeWidth={1.5} className="text-[#340c0c] shrink-0 mt-0.5" />
                      <span className="text-[13px] text-[#555] leading-relaxed">Move up the Loyalty Levels as you shop</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Sparkles size={20} strokeWidth={1.5} className="text-[#340c0c] shrink-0 mt-0.5" />
                      <span className="text-[13px] text-[#555] leading-relaxed">Access your Beauty Profile</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Gift size={20} strokeWidth={1.5} className="text-[#340c0c] shrink-0 mt-0.5" />
                      <span className="text-[13px] text-[#555] leading-relaxed">Enjoy a personalized shopping experience</span>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-[#999] leading-relaxed mt-8">
                  This site is protected by reCAPTCHA and the Google Privacy Policy and Google Terms of Service apply.
                </p>
              </>
            ) : (
              <div>
                <div className="mb-5">
                  <p className="text-[11px] uppercase tracking-widest text-[#856d6d] font-bold">
                    Charlotte&apos;s Darlings
                  </p>
                  <h2 className="font-serif text-[24px] text-[#340c0c] leading-tight">
                    Hello, {user?.firstName}!
                  </h2>
                  <p className="text-xs text-[#666] mt-0.5">{user?.email}</p>
                </div>

                <div className="flex border-b border-[#eae6e6] mb-6 text-xs font-bold uppercase tracking-wider">
                  {[
                    { id: "profile", label: "Profile", icon: UserIcon },
                    { id: "orders", label: "Orders", icon: Package },
                    { id: "security", label: "Password", icon: Lock },
                  ].map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id)
                          setErrorMsg("")
                          setStatusMsg("")
                        }}
                        className={`flex-1 pb-2.5 flex items-center justify-center gap-1.5 cursor-pointer border-b-2 transition-colors ${
                          activeTab === tab.id
                            ? "border-[#340c0c] text-[#340c0c]"
                            : "border-transparent text-[#856d6d]"
                        }`}
                      >
                        <Icon size={14} />
                        {tab.label}
                      </button>
                    )
                  })}
                </div>

                {activeTab === "profile" && (
                  <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-[#340c0c] mb-1.5 uppercase tracking-wide">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={profileFirst}
                        onChange={(e) => setProfileFirst(e.target.value)}
                        required
                        className="w-full border border-[#d6cece] px-3 py-2.5 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#340c0c] mb-1.5 uppercase tracking-wide">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={profileLast}
                        onChange={(e) => setProfileLast(e.target.value)}
                        required
                        className="w-full border border-[#d6cece] px-3 py-2.5 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#340c0c] hover:bg-[#1e0505] disabled:opacity-60 text-white py-3 text-xs font-bold uppercase tracking-[0.15em] cursor-pointer mt-2"
                    >
                      {submitting ? "SAVING..." : "SAVE CHANGES"}
                    </button>
                  </form>
                )}

                {activeTab === "orders" && (
                  <div className="flex flex-col gap-4">
                    {ordersLoading ? (
                      <p className="text-sm text-[#666] py-6 text-center">Loading your orders...</p>
                    ) : orders.length === 0 ? (
                      <p className="text-sm text-[#666] py-6 text-center">
                        You haven&apos;t placed any orders yet.
                      </p>
                    ) : (
                      orders.map((order) => (
                        <div key={order.id} className="border border-[#eae6e6] p-4 bg-[#fcfcfc]">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-[#340c0c] uppercase">
                              Order #{order.id}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                                order.status === "PAID"
                                  ? "bg-[#e3f5ea] text-[#1c5e35]"
                                  : order.status === "CANCELLED"
                                  ? "bg-[#f3eeee] text-[#856d6d]"
                                  : "bg-[#fde8e0] text-[#6e1e2d]"
                              }`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#666] mb-1">
                            Items: {order.items?.reduce((s, i) => s + i.quantity, 0) || 0}
                          </p>
                          <p className="text-sm font-bold text-[#340c0c] mb-3">
                            Total: {formatPrice((order.totalCents || 0) / 100, selectedCountry)}
                          </p>
                          {order.status === "PENDING" && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={orderActionId === order.id}
                                onClick={() => handleOrderAction(order.id, "pay")}
                                className="flex-1 bg-[#340c0c] hover:bg-[#1e0505] text-white py-2 text-[11px] font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                              >
                                Pay Now
                              </button>
                              <button
                                type="button"
                                disabled={orderActionId === order.id}
                                onClick={() => handleOrderAction(order.id, "cancel")}
                                className="flex-1 border border-[#340c0c] text-[#340c0c] hover:bg-[#f5f0f0] py-2 text-[11px] font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === "security" && (
                  <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-[#340c0c] mb-1.5 uppercase tracking-wide">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        className="w-full border border-[#d6cece] px-3 py-2.5 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#340c0c] mb-1.5 uppercase tracking-wide">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        className="w-full border border-[#d6cece] px-3 py-2.5 text-[14px] text-[#340c0c] outline-none focus:border-[#340c0c]"
                      />
                      <p className="text-[11px] text-[#856d6d] mt-1">
                        Min 10 chars, with uppercase, lowercase, number &amp; symbol.
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#340c0c] hover:bg-[#1e0505] disabled:opacity-60 text-white py-3 text-xs font-bold uppercase tracking-[0.15em] cursor-pointer mt-2"
                    >
                      {submitting ? "UPDATING..." : "CHANGE PASSWORD"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {isAuthenticated && (
            <div className="p-5 border-t border-[#eae6e6]">
              <button
                type="button"
                onClick={() => {
                  logout()
                  handleClose()
                }}
                className="w-full flex items-center justify-center gap-2 border border-[#340c0c] text-[#340c0c] hover:bg-[#340c0c] hover:text-white py-3 text-xs font-bold uppercase tracking-[0.15em] transition-colors cursor-pointer"
              >
                <LogOut size={15} />
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
