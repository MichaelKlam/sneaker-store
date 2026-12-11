"use client";

import { useTranslations } from "next-intl";
import { useCompare } from "@/context/CompareContext";
import { Link } from "@/i18n/navigation";

export default function CompareBar() {
  const t = useTranslations("Compare");
  const { items, isReady } = useCompare();

  if (!isReady || items.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-950/90 backdrop-blur-md text-white px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-6 border border-emerald-500/30 animate-in fade-in slide-in-from-bottom-6 duration-300">
      <div className="flex items-center gap-2">
        <span className="text-xl">⚖️</span>
        <span className="text-sm font-semibold">
          {localeTitle(items.length)}: <b className="text-emerald-400">{items.length}</b> / 4
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/compare"
          className="bg-emerald-500 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs sm:text-sm hover:bg-emerald-400 transition-colors shadow-md"
        >
          {t("compareBtn")}
        </Link>
      </div>
    </div>
  );
}

function localeTitle(count: number) {
  return count === 1 ? "Обрано 1 товар" : `Обрано товарів: ${count}`;
}
