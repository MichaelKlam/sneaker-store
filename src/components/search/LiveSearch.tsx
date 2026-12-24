"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";

type SearchProduct = {
  id: string;
  slug: string;
  nameUk: string;
  nameRu: string;
  price: number;
  oldPrice: number | null;
  images: string[];
  brand: string | null;
  stock: number;
};

export default function LiveSearch() {
  const t = useTranslations("Search");
  const locale = useLocale();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.products || []);
        setIsOpen(true);
      } catch (err) {
        console.error("Search fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsOpen(false);
    router.push(`/products?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div ref={containerRef} className="relative w-[95%] max-w-sm mx-auto">
      <form onSubmit={handleSearchSubmit} className="relative flex items-center">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (query.trim() && results.length > 0) setIsOpen(true); }}
          placeholder={t("placeholder")}
          className="w-full bg-white/80 border border-emerald-500/40 rounded-full pl-4 pr-10 max-md:h-[26px] max-md:py-0 md:py-2 text-xs md:text-sm text-slate-950 placeholder-slate-500 focus:outline-none focus:bg-white focus:border-slate-950 transition-all shadow-inner"
        />
        <div className="absolute right-3 flex items-center gap-1.5 text-slate-500">
          {isLoading && <span className="w-3.5 h-3.5 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />}
          {query && !isLoading && (
            <button type="button" onClick={() => { setQuery(""); setResults([]); setIsOpen(false); }} className="hover:text-slate-950 text-xs font-bold">✕</button>
          )}
          {!query && !isLoading && <span className="text-sm">🔍</span>}
        </div>
      </form>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50">
          {results.length > 0 ? (
            <div className="py-2">
              <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                {results.map((product) => {
                  const name = locale === "uk" ? product.nameUk : product.nameRu;
                  return (
                    <Link key={product.id} href={`/products/${product.slug}`} onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors group">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0 relative">
                        {product.images[0] ? <img src={product.images[0]} alt={name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg">👟</div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        {product.brand && <p className="text-[10px] text-gray-500 uppercase font-semibold">{product.brand}</p>}
                        <h4 className="text-xs font-medium text-gray-900 truncate group-hover:text-black">{name}</h4>
                        <p className="text-xs font-bold text-gray-900 mt-0.5">{product.price.toLocaleString("uk-UA")} ₴</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <div className="p-2.5 bg-gray-50 border-t border-gray-100 text-center">
                <button onClick={handleSearchSubmit} className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-black transition-colors shadow-sm">
                  {t("showAll")} ({results.length}+)
                </button>
              </div>
            </div>
          ) : !isLoading ? (
            <div className="p-6 text-center text-gray-500 text-xs">{t("noResults")}</div>
          ) : (
            <div className="p-6 text-center text-gray-500 text-xs">{t("loading")}</div>
          )}
        </div>
      )}
    </div>
  );
}
