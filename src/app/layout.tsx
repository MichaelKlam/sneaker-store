import type { ReactNode } from "react";
import "./globals.css";

// Корневой layout как прозрачная обёртка без тегов html и body (теги html/body рендерятся в [locale]/layout.tsx)
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}

