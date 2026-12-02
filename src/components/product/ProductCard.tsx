import { Link } from "@/i18n/navigation";
import { Prisma } from "@prisma/client";
import Image from "next/image";

type ProductWithCategory = {
  id: string;
  slug: string;
  nameUk: string;
  nameRu: string;
  price: Prisma.Decimal;
  oldPrice: Prisma.Decimal | null;
  images: string[];
  brand: string | null;
  isFeatured: boolean;
  stock: number;
};

type Props = {
  product: ProductWithCategory;
  locale: string;
};

export default function ProductCard({ product, locale }: Props) {
  const name = locale === "uk" ? product.nameUk : product.nameRu;
  const price = Number(product.price);
  const oldPrice = product.oldPrice ? Number(product.oldPrice) : null;
  const hasDiscount = oldPrice && oldPrice > price;
  const mainImage = product.images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col h-full bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow duration-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_12px_28px_-4px_rgba(15,23,42,0.32),0_6px_12px_-2px_rgba(15,23,42,0.18)]"
    >
      {/* Изображение */}
      <div className="relative aspect-square bg-gray-100 overflow-hidden shrink-0">
        {mainImage ? (
          <img
            src={mainImage}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
            <span className="text-6xl">👟</span>
          </div>
        )}

        {hasDiscount && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded z-10">
            -{Math.round(((oldPrice! - price) / oldPrice!) * 100)}%
          </span>
        )}

        {product.isFeatured && (
          <span className="absolute top-3 right-3 bg-black text-white text-xs font-medium px-2 py-1 rounded z-10">
            {locale === "uk" ? "Топ" : "Топ"}
          </span>
        )}
      </div>

      {/* Информация */}
      <div className="p-4 space-y-2 bg-[#ebeef2] flex-1 flex flex-col justify-between">
        {product.brand && (
          <p className="text-xs text-black uppercase tracking-wide font-medium">
            {product.brand}
          </p>
        )}

        <h3 className="font-medium text-black group-hover:text-gray-800 line-clamp-2 leading-snug">
          {name}
        </h3>

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-black">
            {price.toLocaleString("uk-UA")} ₴
          </span>
          {hasDiscount && (
            <span className="text-sm text-gray-700 line-through font-medium">
              {oldPrice!.toLocaleString("uk-UA")} ₴
            </span>
          )}
        </div>

        {product.stock <= 5 && product.stock > 0 && (
          <p className="text-xs text-red-700 font-bold">
            {locale === "uk" ? `Залишилось ${product.stock}` : `Осталось ${product.stock}`}
          </p>
        )}

        {product.stock === 0 && (
          <p className="text-xs text-red-800 font-bold">
            {locale === "uk" ? "Немає в наявності" : "Нет в наличии"}
          </p>
        )}
      </div>
    </Link>
  );
}
