"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
import LiveSearch from "@/components/search/LiveSearch";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export default function Header() {
  const t = useTranslations("Common");
  const { totalItems, isReady: isCartReady, setIsCartOpen } = useCart();
  const { totalItems: totalWishlist, isReady: isWishlistReady } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCloseMobile = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="bg-[linear-gradient(90deg,#38bdf8_0%,#e0f2fe_25%,#a7f3d0_75%,#34d399_100%)] sticky top-0 z-50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(6,78,59,0.2),0_12px_28px_-4px_rgba(15,23,42,0.32),0_6px_12px_-2px_rgba(15,23,42,0.18)] border-b border-emerald-500/40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Логотип */}
        <Link href="/" className="max-md:inline-flex max-md:items-center md:inline-flex md:items-center text-xl md:text-[27px] font-bold text-slate-950 hover:text-emerald-950 transition-colors shrink-0">
            <span className="max-md:order-1 md:order-1">Sneaker</span>
            <span className="max-md:order-3 md:order-2 ml-0 md:ml-0 md:pl-0">Store</span>
            <img
              src="/images/header-sneaker.png"
              alt="SneakerStore Logo"
              className="max-md:order-2 md:order-3 max-md:-mx-1 max-md:-translate-y-0.5 md:-translate-y-2 md:mt-0 md:top-auto self-center md:pointer-events-none md:z-10 -my-3 h-[72px] w-[72px] sm:h-[80px] sm:w-[80px] md:h-[83px] md:w-[83px] object-contain shrink-0 mix-blend-multiply rounded-lg md:ml-12"
            />
        </Link>

        {/* Навигация (десктоп) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-950 shrink-0">
          <Link href="/" className="hover:text-emerald-950 transition-colors">
            {t("home")}
          </Link>
          <Link href="/products" className="hover:text-emerald-950 transition-colors">
            {t("catalog")}
          </Link>
          <Link href="/wishlist" className="hover:text-emerald-950 transition-colors">
            {t("wishlist")}
          </Link>
          <Link href="/cart" className="hover:text-emerald-950 transition-colors">
            {t("cart")}
          </Link>
        </nav>

        {/* Умный поиск (LiveSearch - десктоп) */}
        <div className="flex-1 max-w-sm hidden md:block">
          <LiveSearch />
        </div>

        {/* Переключатель языка + Избранное + Корзина (десктоп) */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <LanguageSwitcher />

          {/* Иконка избранного */}
          <Link
            href="/wishlist"
            className="h-9 inline-flex items-center justify-center relative p-2 hover:bg-white/60 rounded-full transition-colors text-amber-500 hover:text-emerald-950"
            aria-label={t("wishlist")}
            title={t("wishlist")}
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 leading-none" fill="#f59e0b" stroke="none" strokeWidth={0}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            {isWishlistReady && totalWishlist > 0 && (
              <span className="absolute top-0.5 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {totalWishlist > 99 ? "99+" : totalWishlist}
              </span>
            )}
          </Link>

          {/* Иконка корзины (открывает Drawer) */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="h-9 inline-flex items-center justify-center relative p-2 hover:bg-white/60 rounded-full transition-colors text-slate-950 hover:text-emerald-950 font-bold stroke-[2.2]"
            aria-label={t("cart")}
            title={t("cart")}
          >
            <span className="text-xl text-slate-950 stroke-[2.2] font-black drop-shadow-xs leading-none">🛒</span>
            {isCartReady && totalItems > 0 && (
              <span className="absolute top-0.5 -right-1 bg-slate-950 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </button>
        </div>

        {/* Мобильная панель справа */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <Link
            href="/wishlist"
            className="h-9 inline-flex items-center justify-center relative p-2 hover:bg-white/60 rounded-full transition-colors text-amber-500"
            aria-label={t("wishlist")}
            title={t("wishlist")}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 leading-none" fill="#f59e0b" stroke="none" strokeWidth={0}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            {isWishlistReady && totalWishlist > 0 && (
              <span className="absolute top-0.5 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {totalWishlist > 99 ? "99+" : totalWishlist}
              </span>
            )}
          </Link>

          <button
            onClick={() => setIsCartOpen(true)}
            className="h-9 inline-flex items-center justify-center relative p-2 hover:bg-white/60 rounded-full transition-colors text-slate-950"
            aria-label={t("cart")}
            title={t("cart")}
          >
            <span className="text-lg leading-none">🛒</span>
            {isCartReady && totalItems > 0 && (
              <span className="absolute top-0.5 -right-1 bg-slate-950 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-white/80 border border-emerald-500/30 text-slate-950 hover:bg-white transition-colors"
            aria-label="Toggle menu"
          >
            <span className="text-xl font-bold">
              {mobileMenuOpen ? "✕" : "☰"}
            </span>
          </button>
        </div>
      </div>
      
      {/* Плавно выпадающее мобильное меню (md:hidden) через CSS Grid */}
      <div
        className={`md:hidden absolute top-16 left-0 right-0 z-50 grid transition-all duration-[1200ms] ease-in-out bg-emerald-100/95 backdrop-blur-md border-b border-emerald-600/40 shadow-xl ${
          mobileMenuOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden px-4 py-1 pb-1">
          <div className="space-y-1">
            <div className="w-full">
              <div className="py-0">
                <LiveSearch />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1 pt-0.5 border-t border-emerald-600/40 text-xs sm:text-sm font-semibold text-slate-950">
              <Link
                href="/"
                onClick={handleCloseMobile}
                className="py-0.5 relative w-full flex items-center justify-center bg-emerald-200/90 hover:bg-emerald-300 rounded-xl border border-emerald-600/40 transition-colors shadow-sm font-bold text-slate-950"
              >
                <span className="w-32 flex items-center justify-start gap-2 whitespace-nowrap">
                  <span>{t("home")}</span>
                </span>
              </Link>
              <Link
                href="/products"
                onClick={handleCloseMobile}
                className="py-0.5 relative w-full flex items-center justify-center bg-emerald-200/90 hover:bg-emerald-300 rounded-xl border border-emerald-600/40 transition-colors shadow-sm font-bold text-slate-950"
              >
                <span className="w-32 flex items-center justify-start gap-2 whitespace-nowrap">
                  <span>{t("catalog")}</span>
                </span>
              </Link>
              <Link
                href="/wishlist"
                onClick={handleCloseMobile}
                className="py-0.5 relative w-full flex items-center justify-center bg-emerald-200/90 hover:bg-emerald-300 rounded-xl border border-emerald-600/40 transition-colors shadow-sm font-bold text-slate-950"
              >
                <span className="w-32 flex items-center justify-start gap-2 whitespace-nowrap">
                  <span>{t("wishlist")}</span>
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="#f59e0b" stroke="none" strokeWidth={0}>
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </span>
                {isWishlistReady && totalWishlist > 0 && (
                  <span className="absolute right-2.5 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    {totalWishlist}
                  </span>
                )}
              </Link>
              <Link
                href="/cart"
                onClick={handleCloseMobile}
                className="py-0.5 relative w-full flex items-center justify-center bg-emerald-200/90 hover:bg-emerald-300 rounded-xl border border-emerald-600/40 transition-colors shadow-sm font-bold text-slate-950"
              >
                <span className="w-32 flex items-center justify-start gap-2 whitespace-nowrap">
                  <span>{t("cart")}</span>
                  <span>🛒</span>
                </span>
                {isCartReady && totalItems > 0 && (
                  <span className="absolute right-2.5 bg-slate-950 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>

            <div className="flex items-center justify-center h-5 mt-0.5 pt-0.5 pb-0 border-t border-emerald-600/40">
              <div className="w-32 flex items-center justify-start gap-2 whitespace-nowrap leading-none">
                <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wide">
                  Язык / Мова:
                </span>
                <div className="scale-95 origin-left [&_button]:py-0 [&_button]:px-1 [&_button]:h-4 [&_button]:leading-none [&_button]:text-xs [&_.gap-1]:gap-0.5">
                  <LanguageSwitcher />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}


