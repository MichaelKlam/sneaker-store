"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
import { useCart } from "@/context/CartContext";

export default function Header() {
  const t = useTranslations("Common");
  const { totalItems, isReady } = useCart();

  return (
    <header className="bg-[linear-gradient(125deg,#38bdf8_0%,#bae6fd_22%,#ffffff_28%,#e0f2fe_42%,#ffffff_50%,#f0fdfa_58%,#a7f3d0_72%,#ffffff_78%,#34d399_100%)] sticky top-0 z-50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(6,78,59,0.2),0_12px_28px_-4px_rgba(15,23,42,0.32),0_6px_12px_-2px_rgba(15,23,42,0.18)] border-b border-emerald-500/40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Логотип */}
        <Link href="/" className="text-xl font-bold text-slate-950 hover:text-emerald-950 transition-colors">
            SneakerStore
        </Link>

        {/* Навигация */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-950">
          <Link href="/" className="hover:text-emerald-950 transition-colors">
            {t("home")}
          </Link>
          <Link href="/products" className="hover:text-emerald-950 transition-colors">
            {t("catalog")}
          </Link>
          <Link href="/cart" className="hover:text-emerald-950 transition-colors">
            {t("cart")}
          </Link>
        </nav>

        {/* Переключатель языка + корзина */}
        <div className="flex items-center gap-4">
          <LanguageSwitcher />

          <Link
            href="/cart"
            className="relative p-2 hover:bg-white/60 rounded-full transition-colors text-slate-950 hover:text-emerald-950"
            aria-label={t("cart")}
          >
            <span className="text-lg">🛒</span>
            {isReady && totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-slate-950 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
