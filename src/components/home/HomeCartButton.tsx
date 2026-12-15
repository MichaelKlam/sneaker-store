"use client";

import { useCart } from "@/context/CartContext";

type Props = {
  ariaLabel: string;
};

export default function HomeCartButton({ ariaLabel }: Props) {
  const { setIsCartOpen } = useCart();

  return (
    <button
      onClick={() => setIsCartOpen(true)}
      className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-1.5 md:py-3 bg-[linear-gradient(120deg,#38bdf8_0%,#7dd3fc_14%,#bae6fd_26%,#e0f2fe_36%,#ffffff_48%,#d1fae5_68%,#6ee7b7_100%)] text-slate-950 font-semibold rounded-xl hover:opacity-95 transition-all shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(6,78,59,0.2),0_12px_28px_-4px_rgba(15,23,42,0.32),0_6px_12px_-2px_rgba(15,23,42,0.18)] border border-emerald-500/40 text-base"
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      <span className="text-slate-950 drop-shadow-xs">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6"
          fill="none"
          stroke="#020617"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H19m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </span>
    </button>
  );
}
