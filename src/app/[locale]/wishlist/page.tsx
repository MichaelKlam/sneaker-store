"use client";

import { useTranslations, useLocale } from "next-intl";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { Link } from "@/i18n/navigation";

export default function WishlistPage() {
  const t = useTranslations("Wishlist");
  const tCart = useTranslations("Cart");
  const locale = useLocale();
  const { items, removeItem, clearWishlist, isReady } = useWishlist();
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
        <div className="text-6xl mb-6">🤍</div>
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
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">
          {t("title")} ({items.length})
        </h1>
        <button
          onClick={clearWishlist}
          className="text-sm text-gray-500 hover:text-red-600 transition-colors"
        >
          {locale === "uk" ? "Очистити обране" : "Очистить избранное"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {items.map((item) => {
          const name = locale === "uk" ? item.nameUk : item.nameRu;

          return (
            <div
              key={item.productId}
              className="flex flex-col bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-md relative group"
            >
              <div className="relative aspect-square bg-gray-100 overflow-hidden">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-4xl">
                    👟
                  </div>
                )}
                <button
                  onClick={() => removeItem(item.productId)}
                  className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-xs rounded-full flex items-center justify-center text-red-500 shadow-md hover:bg-white transition-colors"
                  title={t("removed")}
                >
                  ❤️
                </button>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3 bg-[#ebeef2]">
                <div>
                  {item.brand && (
                    <p className="text-xs text-black uppercase tracking-wide font-medium mb-1">
                      {item.brand}
                    </p>
                  )}
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-medium text-black hover:underline line-clamp-2"
                  >
                    {name}
                  </Link>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-black">
                    {item.price.toLocaleString("uk-UA")} ₴
                  </span>
                </div>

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
                      size: "42", // дефолтный размер или первый доступный
                    });
                  }}
                  className="w-full bg-black text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-gray-800 transition-colors"
                >
                  {t("moveToCart")}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
