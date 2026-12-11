"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

type Props = {
  product: {
    id: string;
    slug: string;
    nameUk: string;
    nameRu: string;
    price: number;
    oldPrice?: number | null;
    images: string[];
    brand: string | null;
    sizes: string[];
    stock: number;
  };
};

export default function AddToCartButton({ product }: Props) {
  const t = useTranslations("Product");
  const { addItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();

  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes[0] || ""
  );
  const [isAdding, setIsAdding] = useState(false);

  const isFav = isInWishlist(product.id);

  const handleAdd = () => {
    if (!selectedSize || product.stock === 0) return;

    setIsAdding(true);

    addItem({
      productId: product.id,
      slug: product.slug,
      nameUk: product.nameUk,
      nameRu: product.nameRu,
      price: product.price,
      image: product.images[0] || "",
      brand: product.brand,
      size: selectedSize,
    });

    setTimeout(() => setIsAdding(false), 600);
  };

  const handleToggleWishlist = () => {
    toggleItem({
      productId: product.id,
      slug: product.slug,
      nameUk: product.nameUk,
      nameRu: product.nameRu,
      price: product.price,
      oldPrice: product.oldPrice,
      image: product.images[0] || "",
      brand: product.brand,
      stock: product.stock,
    });
  };

  return (
    <div className="space-y-4">
      {/* Выбор размера */}
      {product.sizes.length > 0 && (
        <div>
          <p className="text-sm text-gray-500 mb-3">{t("size")}</p>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`w-14 h-11 border rounded-lg text-sm font-medium transition-colors ${
                  selectedSize === size
                    ? "border-black bg-black text-white"
                    : "border-gray-300 hover:border-black"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Кнопки Добавить в корзину + Избранное */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={handleAdd}
          disabled={product.stock === 0 || !selectedSize || isAdding}
          className="flex-1 bg-black text-white py-4 px-8 rounded-xl font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isAdding ? "✓" : t("addToCart")}
        </button>

        <button
          onClick={handleToggleWishlist}
          className={`w-14 h-14 border rounded-xl flex items-center justify-center text-xl transition-all shadow-sm ${
            isFav
              ? "border-red-500 bg-red-50 text-red-500 hover:bg-red-100"
              : "border-gray-300 bg-white text-gray-700 hover:border-black hover:text-red-500"
          }`}
          aria-label={t("wishlist")}
          title={t("wishlist")}
        >
          {isFav ? "❤️" : "🤍"}
        </button>
      </div>
    </div>
  );
}

