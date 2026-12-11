"use client";

import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";

type Props = {
  defaultValue: string;
};

export default function ProductSort({ defaultValue }: Props) {
  const t = useTranslations("Catalog");
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sortValue = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    
    if (sortValue && sortValue !== "featured") {
      params.set("sort", sortValue);
    } else {
      params.delete("sort");
    }

    router.push(`/products?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-gray-500 whitespace-nowrap">
        {t("sortBy")}:
      </span>
      <select
        value={defaultValue}
        onChange={handleChange}
        className="border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white font-medium focus:outline-none focus:border-black"
      >
        <option value="featured">{t("featured")}</option>
        <option value="price-asc">{t("priceAsc")}</option>
        <option value="price-desc">{t("priceDesc")}</option>
        <option value="newest">{t("newest")}</option>
      </select>
    </div>
  );
}
