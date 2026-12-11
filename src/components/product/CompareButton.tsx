"use client";

import { useTranslations } from "next-intl";
import { useCompare } from "@/context/CompareContext";

type ProductWithCategory = {
  id: string;
  slug: string;
  nameUk: string;
  nameRu: string;
  price: any;
  oldPrice?: any | null;
  images: string[];
  brand: string | null;
  sizes: string[];
  colorUk?: string | null;
  colorRu?: string | null;
  stock: number;
  descriptionUk?: string | null;
  descriptionRu?: string | null;
};

type Props = {
  product: ProductWithCategory;
  locale: string;
};

export default function CompareButton({ product, locale }: Props) {
  const t = useTranslations("Product");
  const { isInCompare, toggleItem } = useCompare();

  const isComp = isInCompare(product.id);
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
      sizes: product.sizes || [],
      colorUk: product.colorUk,
      colorRu: product.colorRu,
      stock: product.stock,
      descriptionUk: product.descriptionUk,
      descriptionRu: product.descriptionRu,
    });
  };

  return (
    <button
      onClick={handleToggle}
      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md ${
        isComp
          ? "bg-slate-900 text-white hover:bg-black"
          : "bg-white/90 backdrop-blur-xs text-gray-700 hover:bg-white hover:text-black"
      }`}
      aria-label={t("compare")}
      title={t("compare")}
    >
      ⚖️
    </button>
  );
}
