import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/product/ProductCard";
import ProductSort from "@/components/product/ProductSort";
import { Link } from "@/i18n/navigation";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Catalog");

  const resolvedSearchParams = await searchParams;
  const categorySlug = typeof resolvedSearchParams.category === "string" ? resolvedSearchParams.category : undefined;
  const brandFilter = typeof resolvedSearchParams.brand === "string" ? resolvedSearchParams.brand : undefined;
  const sizeFilter = typeof resolvedSearchParams.size === "string" ? resolvedSearchParams.size : undefined;
  const colorFilter = typeof resolvedSearchParams.color === "string" ? resolvedSearchParams.color : undefined;
  const inStockOnly = resolvedSearchParams.inStock === "true";
  const minPrice = resolvedSearchParams.minPrice ? Number(resolvedSearchParams.minPrice) : undefined;
  const maxPrice = resolvedSearchParams.maxPrice ? Number(resolvedSearchParams.maxPrice) : undefined;
  const sortBy = typeof resolvedSearchParams.sort === "string" ? resolvedSearchParams.sort : "featured";

  const categories = await prisma.category.findMany({
    orderBy: { nameUk: "asc" },
  });

  const allActiveProducts = await prisma.product.findMany({
    where: { isActive: true },
    include: { category: true },
  });

  const allBrands = Array.from(new Set(allActiveProducts.map((p) => p.brand).filter(Boolean))) as string[];
  const allSizes = Array.from(new Set(allActiveProducts.flatMap((p) => p.sizes))).sort();
  const allColors = Array.from(
    new Set(
      allActiveProducts.map((p) => (locale === "uk" ? p.colorUk : p.colorRu)).filter(Boolean)
    )
  ) as string[];

  const filteredProducts = allActiveProducts.filter((p) => {
    if (categorySlug && p.category.slug !== categorySlug) return false;
    if (brandFilter && p.brand !== brandFilter) return false;
    if (sizeFilter && !p.sizes.includes(sizeFilter)) return false;
    if (inStockOnly && p.stock <= 0) return false;

    const priceNum = Number(p.price);
    if (minPrice !== undefined && !isNaN(minPrice) && priceNum < minPrice) return false;
    if (maxPrice !== undefined && !isNaN(maxPrice) && priceNum > maxPrice) return false;

    if (colorFilter) {
      const pColor = locale === "uk" ? p.colorUk : p.colorRu;
      if (pColor !== colorFilter) return false;
    }

    return true;
  });

  filteredProducts.sort((a, b) => {
    const priceA = Number(a.price);
    const priceB = Number(b.price);

    if (sortBy === "price-asc") return priceA - priceB;
    if (sortBy === "price-desc") return priceB - priceA;
    if (sortBy === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
  });

  const products = filteredProducts.map((p) => ({
    ...p,
    price: Number(p.price),
    oldPrice: p.oldPrice ? Number(p.oldPrice) : null,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
            {t("title")}
          </h1>
          <p className="text-gray-600">
            {locale === "uk" ? `Знайдено товарів: ${products.length}` : `Найдено товаров: ${products.length}`}
          </p>
        </div>

        <Suspense fallback={<div className="h-10 w-40 bg-gray-100 rounded-xl animate-pulse" />}>
          <ProductSort defaultValue={sortBy} />
        </Suspense>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-72 flex-shrink-0">
          <form method="GET" className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6 sticky top-24">
            <div className="flex items-center justify-between border-b pb-4">
              <h2 className="font-bold text-lg">{t("filters")}</h2>
              <Link href="/products" className="text-xs text-red-600 hover:underline">
                {t("resetFilters")}
              </Link>
            </div>

            {sortBy !== "featured" && <input type="hidden" name="sort" value={sortBy} />}

            <div>
              <h3 className="font-semibold text-xs uppercase tracking-wider text-gray-500 mb-3">
                {locale === "uk" ? "Категорії" : "Категории"}
              </h3>
              <div className="space-y-1">
                <label className="flex items-center gap-2 text-sm cursor-pointer py-1">
                  <input
                    type="radio"
                    name="category"
                    value=""
                    defaultChecked={!categorySlug}
                    className="accent-black"
                  />
                  <span>{locale === "uk" ? "Всі категорії" : "Все категории"}</span>
                </label>
                {categories.map((cat) => {
                  const catName = locale === "uk" ? cat.nameUk : cat.nameRu;
                  const isChecked = categorySlug === cat.slug;
                  return (
                    <label key={cat.id} className="flex items-center gap-2 text-sm cursor-pointer py-1">
                      <input
                        type="radio"
                        name="category"
                        value={cat.slug}
                        defaultChecked={isChecked}
                        className="accent-black"
                      />
                      <span>{catName}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {allBrands.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-xs uppercase tracking-wider text-gray-500 mb-3">
                  {t("brands")}
                </h3>
                <select
                  name="brand"
                  defaultValue={brandFilter || ""}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-black"
                >
                  <option value="">{locale === "uk" ? "Всі бренди" : "Все бренды"}</option>
                  {allBrands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            )}

            {allSizes.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-xs uppercase tracking-wider text-gray-500 mb-2">
                  {t("sizes")} (EU)
                </h3>
                <p className="text-[11px] text-gray-400 mb-3">
                  {locale === "uk" ? "Підказка: 40 EU ≈ 7 US / 6.5 UK" : "Подсказка: 40 EU ≈ 7 US / 6.5 UK"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {allSizes.map((s) => {
                    const isSelected = sizeFilter === s;
                    return (
                      <span key={s}>
                        <input type="radio" name="size" value={s} defaultChecked={isSelected} id={`size-${s}`} className="sr-only peer" />
                        <label
                          htmlFor={`size-${s}`}
                          className="w-11 h-9 rounded-lg text-xs font-bold border inline-flex items-center justify-center cursor-pointer bg-gray-50 text-gray-800 border-gray-200 peer-checked:bg-black peer-checked:text-white peer-checked:border-black"
                        >
                          {s}
                        </label>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {allColors.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-xs uppercase tracking-wider text-gray-500 mb-3">
                  {t("colors")}
                </h3>
                <select
                  name="color"
                  defaultValue={colorFilter || ""}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-black"
                >
                  <option value="">{locale === "uk" ? "Всі кольори" : "Все цвета"}</option>
                  {allColors.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="border-t pt-4">
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  name="inStock"
                  value="true"
                  defaultChecked={inStockOnly}
                  className="w-4 h-4 rounded accent-black"
                />
                <span>{t("inStockOnly")}</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-black text-white py-3 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors shadow-md"
            >
              {locale === "uk" ? "Застосувати фільтри" : "Применить фильтры"}
            </button>
          </form>
        </aside>

        <div className="flex-1">
          {products.length === 0 ? (
            <div className="text-center py-20 text-gray-500 bg-white border border-gray-200 rounded-2xl">
              {locale === "uk" ? "Товарів за вашими фільтрами не знайдено" : "Товаров по вашим фильтрам не найдено"}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  locale={locale}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
