"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useCart } from "@/context/CartContext";
import { Link } from "@/i18n/navigation";

export default function CartDrawer() {
  const t = useTranslations("Cart");
  const locale = useLocale();
  const {
    items, removeItem, updateQuantity, updateSize, totalItems,
    subtotalPrice, totalPrice, discountAmount, promoCode,
    applyPromo, removePromo, isCartOpen, setIsCartOpen, isReady
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");

  if (!isReady || !isCartOpen) return null;

  const FREE_SHIPPING = 3000;
  const needed = Math.max(0, FREE_SHIPPING - totalPrice);
  const pct = Math.min(100, Math.round((totalPrice / FREE_SHIPPING) * 100));

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError("");
    const res = applyPromo(promoInput);
    if (res.success) setPromoInput("");
    else setPromoError(t("invalidPromo"));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setIsCartOpen(false)} />
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-bold flex items-center gap-2">🛒 {t("title")} ({totalItems})</h2>
            <button onClick={() => setIsCartOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-black hover:bg-gray-200">✕</button>
          </div>

          <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-3">
            <div className="flex justify-between text-xs font-semibold text-emerald-900 mb-1.5">
              <span>{needed > 0 ? `${t("freeShippingProgress")} ${needed.toLocaleString("uk-UA")} ₴` : t("freeShippingReached")}</span>
              <span>{pct}%</span>
            </div>
            <div className="w-full bg-emerald-200/60 rounded-full h-2 overflow-hidden">
              <div className="bg-emerald-600 h-full transition-all duration-500 rounded-full" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="text-5xl">🛍️</div>
                <p className="text-gray-500 font-medium">{t("empty")}</p>
                <button onClick={() => setIsCartOpen(false)} className="px-6 py-2.5 bg-black text-white rounded-xl text-sm font-medium hover:bg-gray-800">{t("continueShopping")}</button>
              </div>
            ) : (
              items.map((item) => {
                const name = locale === "uk" ? item.nameUk : item.nameRu;
                return (
                  <div key={`${item.productId}-${item.size}`} className="flex gap-4 p-3 bg-slate-300/80 border border-gray-400 rounded-xl relative shadow-sm text-gray-900">
                    <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden shrink-0 relative">
                      {item.image ? <img src={item.image} alt={name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">👟</div>}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex justify-between gap-2">
                        <div className="min-w-0">
                          {item.brand && <p className="text-[10px] text-gray-500 uppercase font-semibold">{item.brand}</p>}
                          <Link href={`/products/${item.slug}`} onClick={() => setIsCartOpen(false)} className="text-sm font-medium text-gray-900 truncate block hover:underline">{name}</Link>
                        </div>
                        <button onClick={() => removeItem(item.productId, item.size)} className="text-gray-400 hover:text-red-600 text-sm p-1">🗑️</button>
                      </div>
                      <div className="flex items-center gap-2 my-1">
                        <span className="text-xs text-gray-500">{locale === "uk" ? "Розмір:" : "Размер:"}</span>
                        <select value={item.size} onChange={(e) => updateSize(item.productId, item.size, e.target.value)} className="text-xs font-bold border border-gray-300 rounded px-1.5 py-0.5 bg-white">
                          <option value={item.size}>{item.size}</option>
                          {["38", "39", "40", "41", "42", "43", "44", "45"].filter((s) => s !== item.size).map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <div className="flex items-center border border-gray-300 rounded-lg bg-white">
                          <button onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)} className="w-7 h-7 flex items-center justify-center font-bold">-</button>
                          <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)} className="w-7 h-7 flex items-center justify-center font-bold">+</button>
                        </div>
                        <span className="text-sm font-bold text-gray-900">{(item.price * item.quantity).toLocaleString("uk-UA")} ₴</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          {items.length > 0 && (
            <div className="border-t border-gray-200 p-6 bg-gray-50 space-y-4">
              <form onSubmit={handlePromo} className="space-y-1.5">
                <div className="flex gap-2">
                  <input type="text" placeholder={t("promoPlaceholder")} value={promoInput} onChange={(e) => setPromoInput(e.target.value)} className="flex-1 text-xs border border-gray-300 rounded-lg px-3 py-2 bg-white uppercase font-semibold" />
                  <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold">{t("applyPromo")}</button>
                </div>
                {promoCode && (
                  <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                    <span>✓ {t("promoApplied")}: <b>{promoCode}</b></span>
                    <button type="button" onClick={removePromo} className="text-red-500 hover:underline">{t("remove")}</button>
                  </div>
                )}
                {promoError && <p className="text-xs text-red-600 font-medium">{promoError}</p>}
              </form>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-600"><span>{t("subtotal")}</span><span>{subtotalPrice.toLocaleString("uk-UA")} ₴</span></div>
                {discountAmount > 0 && <div className="flex justify-between text-emerald-700 font-medium"><span>{t("discount")}</span><span>-{discountAmount.toLocaleString("uk-UA")} ₴</span></div>}
                <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-2"><span>{t("total")}</span><span>{totalPrice.toLocaleString("uk-UA")} ₴</span></div>
              </div>
              <Link href="/checkout" onClick={() => setIsCartOpen(false)} className="block w-full text-center bg-black text-white py-3.5 rounded-xl font-bold shadow-lg">{t("checkout")}</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

