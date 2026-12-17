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

  const isSaved = isInWishlist(product.id);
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
      type="button"
      onClick={handleToggle}
      className="w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md bg-white border border-gray-200 cursor-pointer hover:bg-gray-50"
      aria-label={t("wishlist")}
      title={t("wishlist")}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 transition-colors"
        fill={isSaved ? '#dc2626' : '#facc15'}
        stroke="none"
        strokeWidth={0}
      >
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    </button>
  );
}
