import React from "react"

// Boş kart şəkli + üstündə seçilmiş valyutada məbləğ (məs. £25.00, €29.25, ₼42.50)
export default function GiftCardImage({ label, className = "" }) {
  const long = String(label).length > 7
  return (
    <div className={`relative ${className || "w-full"}`} style={{ containerType: "inline-size" }}>
      <img src="/assets/img/egift/card-blank.webp" alt="eGift Card" className="w-full h-auto block" />
      <span
        className="absolute left-0 right-0 text-center"
        style={{
          top: long ? "67.5%" : "66%",
          fontSize: long ? "7cqw" : "9cqw",
          lineHeight: 1,
          fontFamily: '"Cinzel", "Trajan Pro", "Times New Roman", serif',
          color: "#e9bfa4",
        }}
      >
        {label}
      </span>
    </div>
  )
}
