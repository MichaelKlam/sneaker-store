import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import Header from "@/components/layout/Header";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { CompareProvider } from "@/context/CompareContext";
import CartDrawer from "@/components/cart/CartDrawer";
import CompareBar from "@/components/compare/CompareBar";
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  // Проверяем, что язык поддерживается
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Включаем статическую генерацию + правильный язык
  setRequestLocale(locale);

  // Загружаем переводы
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#DFDEE4] text-gray-900 relative">
        <NextIntlClientProvider messages={messages}>
          <WishlistProvider>
            <CompareProvider>
              <CartProvider>
                <Header />
                <CartDrawer />
                <CompareBar />
                <div className="container mx-auto px-4 pt-2 mt-2 md:pt-5 md:mt-5">
                  <span 
                    className="text-[24pt] md:text-[38.5pt] font-bold italic text-slate-950 font-sans inline-block tracking-wide"
                    style={{
                      textShadow: "0 4px 8px rgba(15, 23, 42, 0.65), 0 2px 4px rgba(15, 23, 42, 0.4)"
                    }}
                  >
                    KlimoVStyle
                  </span>
                </div>
                <main className="flex-1">{children}</main>

                {/* Простой футер */}
                <footer className="border-t py-6 text-center text-sm text-gray-700 bg-white/40 backdrop-blur-xs">
                  © {new Date().getFullYear()} SneakerStore
                </footer>
              </CartProvider>
            </CompareProvider>
          </WishlistProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}


