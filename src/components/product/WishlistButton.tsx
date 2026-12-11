"use client";

import { useTranslations } from "next-intl";
import { useWishlist } from "@/context/WishlistContext";

type ProductWithCategory = {
  id: string;
  slug: string;
  nameUk: string;
  nameRu: string;
  price: any;
  oldPrice: any;
  images: string[];
  brand: string | null;
  isFeatured: boolean;
  stock: number;
};

type Props = {
  product: ProductWithCategory;
  locale: string;
};

export default function WishlistButton({ product, locale }: Props) {
  const t = useTranslations("Product");
  const { isInWishlist, toggleItem } = useWishlist();

  const isFav = isInWishlist(product.id);
  const price = Number(product.price);
  const oldPrice = product.oldPrice ? Number(product.oldPrice) : null;

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem({
      productId: product.id,
      slug: product.slug,
      nameUk: product.nameUk,
      nameRu: product.nameRu,
      price,
      oldPrice,
      image: product.images[0] || "",
      brand: product.brand,
      stock: product.stock,
    });
  };

  return (
    <button
      onClick={handleToggle}
      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md bg-white border border-gray-200 ${
        isFav
          ? "text-red-600 hover:bg-gray-50"
          : "text-slate-800 hover:text-red-600 hover:bg-gray-50"
      }`}
      aria-label={t("wishlist")}
      title={t("wishlist")}
    >
      <span className={`text-lg transition-transform ${isFav ? "text-red-600 fill-red-600 drop-shadow-xs" : "text-slate-800 stroke-[2.2]"}`}>
        {isFav ? "❤️" : "🤍"}
      </span>
    </button>
  );
}
