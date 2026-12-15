"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCompare } from "@/context/CompareContext";
import { useCart } from "@/context/CartContext";

export default function ComparePage() {
  const t = useTranslations("Compare");
  const tCart = useTranslations("Cart");
  const locale = useLocale();
  const { items, removeItem, clearCompare, isReady } = useCompare();
  const { addItem } = useCart();

  if (!isReady) {
    return (
      <div className="container mx-auto px-4 py-20 text-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-6">⚖️</div>
        <h1 className="text-2xl font-bold mb-3">{t("title")}</h1>
        <p className="text-gray-600 mb-8">{t("empty")}</p>
        <Link
          href="/products"
          className="inline-flex items-center justify-center px-8 py-3 bg-black text-white font-medium rounded-xl hover:bg-gray-800 transition-colors"
        >
          {tCart("continueShopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 overflow-x-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">
          {t("title")} ({items.length}/4)
        </h1>
        <button
          onClick={clearCompare}
          className="text-sm text-gray-500 hover:text-red-600 transition-colors"
        >
          {t("clearAll")}
        </button>
      </div>

      <div className="min-w-[768px] bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
        <div className="grid grid-cols-5 border-b border-gray-200 bg-gray-50 p-4">
          <div className="font-semibold text-gray-500 text-sm flex items-center">
            {locale === "uk" ? "Характеристики" : "Характеристики"}
          </div>
          {items.map((item) => {
            const name = locale === "uk" ? item.nameUk : item.nameRu;
            return (
              <div key={item.productId} className="flex flex-col items-center text-center px-2">
                <div className="w-28 h-28 bg-gray-100 rounded-xl overflow-hidden mb-3 shadow-inner relative">
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="absolute top-1 right-1 z-10 w-[22px] h-[22px] bg-white/95 hover:bg-white text-red-600 hover:text-red-700 rounded-full flex items-center justify-center text-[10px] shadow-md border border-gray-200 transition-colors"
                    title={t("remove")}
                  >
                    ✕
                  </button>
                  {item.image ? (
                    <img src={item.image} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl">👟</div>
                  )}
                </div>
                <Link
                  href={`/products/${item.slug}`}
                  className="font-bold text-sm text-gray-900 hover:underline line-clamp-2 mb-1"
                >
                  {name}
                </Link>
              </div>
            );
          })}
          {Array.from({ length: 4 - items.length }).map((_, idx) => (
            <div key={idx} className="flex flex-col items-center justify-center text-gray-400 text-xs p-6 border-dashed border border-gray-200 rounded-xl m-2">
              <span>+ {t("addMore")}</span>
            </div>
          ))}
        </div>

        <div className="divide-y divide-gray-200 text-sm">
          <div className="grid grid-cols-5 p-4 hover:bg-gray-50/50">
            <div className="font-semibold text-gray-500">{t("brand")}</div>
            {items.map((item) => (
              <div key={item.productId} className="text-center font-medium text-gray-900">
                {item.brand || "—"}
              </div>
            ))}
            {Array.from({ length: 4 - items.length }).map((_, idx) => <div key={idx} />)}
          </div>

          <div className="grid grid-cols-5 p-4 hover:bg-gray-50/50">
            <div className="font-semibold text-gray-500">{t("price")}</div>
            {items.map((item) => (
              <div key={item.productId} className="text-center font-bold text-lg text-gray-900">
                {item.price.toLocaleString("uk-UA")} ₴
              </div>
            ))}
            {Array.from({ length: 4 - items.length }).map((_, idx) => <div key={idx} />)}
          </div>

          <div className="grid grid-cols-5 p-4 hover:bg-gray-50/50">
            <div className="font-semibold text-gray-500">{t("color")}</div>
            {items.map((item) => {
              const color = locale === "uk" ? item.colorUk : item.colorRu;
              return (
                <div key={item.productId} className="text-center text-gray-700">
                  {color || "—"}
                </div>
              );
            })}
            {Array.from({ length: 4 - items.length }).map((_, idx) => <div key={idx} />)}
          </div>

          <div className="grid grid-cols-5 p-4 hover:bg-gray-50/50">
            <div className="font-semibold text-gray-500">{t("sizes")}</div>
            {items.map((item) => (
              <div key={item.productId} className="text-center">
                <div className="flex flex-wrap gap-1 justify-center">
                  {item.sizes && item.sizes.length > 0 ? (
                    item.sizes.map((s) => (
                      <span key={s} className="px-2 py-0.5 bg-gray-100 rounded text-xs font-semibold">
                        {s}
                      </span>
                    ))
                  ) : (
                    "—"
                  )}
                </div>
              </div>
            ))}
            {Array.from({ length: 4 - items.length }).map((_, idx) => <div key={idx} />)}
          </div>

          <div className="grid grid-cols-5 p-4 hover:bg-gray-50/50">
            <div className="font-semibold text-gray-500">{t("material")}</div>
            {items.map((item) => (
              <div key={item.productId} className="text-center text-gray-700 text-xs">
                {locale === "uk" ? "Премиум шкіра / Демісезон" : "Премиум кожа / Демисезон"}
              </div>
            ))}
            {Array.from({ length: 4 - items.length }).map((_, idx) => <div key={idx} />)}
          </div>

          <div className="grid grid-cols-5 p-4 hover:bg-gray-50/50">
            <div className="font-semibold text-gray-500">{t("cushioning")}</div>
            {items.map((item) => (
              <div key={item.productId} className="text-center text-gray-700 text-xs">
                {locale === "uk" ? "Air-Sole / Пеневая вставка" : "Air-Sole / Пенная вставка"}
              </div>
            ))}
            {Array.from({ length: 4 - items.length }).map((_, idx) => <div key={idx} />)}
          </div>

          <div className="grid grid-cols-5 p-4 hover:bg-gray-50/50">
            <div className="font-semibold text-gray-500">{t("drop")}</div>
            {items.map((item) => (
              <div key={item.productId} className="text-center text-gray-700 text-xs">
                {locale === "uk" ? "Lifestyle / Повсякденні" : "Lifestyle / Повседневные"}
              </div>
            ))}
            {Array.from({ length: 4 - items.length }).map((_, idx) => <div key={idx} />)}
          </div>

          <div className="grid grid-cols-5 p-4 bg-gray-50">
            <div className="font-semibold text-gray-500 flex items-center">{tCart("addToCart")}</div>
            {items.map((item) => (
              <div key={item.productId} className="text-center">
                <button
                  onClick={() => {
                    addItem({
                      productId: item.productId,
                      slug: item.slug,
                      nameUk: item.nameUk,
                      nameRu: item.nameRu,
                      price: item.price,
                      image: item.image,
                      brand: item.brand,
                      size: item.sizes[0] || "42",
                    });
                  }}
                  className="w-full bg-black text-white py-2.5 rounded-xl text-xs font-bold hover:bg-gray-800 transition-colors shadow-sm"
                >
                  {tCart("addToCart")}
                </button>
              </div>
            ))}
            {Array.from({ length: 4 - items.length }).map((_, idx) => <div key={idx} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
