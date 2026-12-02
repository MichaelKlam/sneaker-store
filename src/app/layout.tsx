import type { ReactNode } from "react";
import "./globals.css";

// Корневой layout — минимальный.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=overused-grotesk@400,500,600,700&f[]=lineal@400,500,600,700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
