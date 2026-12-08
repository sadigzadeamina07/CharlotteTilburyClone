import React from "react"
import { Link } from "react-router"
import HeroDesktopBanner from "/assets/img/Hero.png"
import HeroMobileBanner from "/assets/img/HeroMobile.gif"

function Hero() {
  return (
    <Link to="/home">
      {/* brauzer yalnız ekrana uyğun bir şəkli yükləyir */}
      <picture>
        <source media="(min-width: 768px)" srcSet={HeroDesktopBanner} />
        <img src={HeroMobileBanner} className="w-full block" alt="Hero Banner" fetchPriority="high" />
      </picture>
    </Link>
  )
}

export default Hero
