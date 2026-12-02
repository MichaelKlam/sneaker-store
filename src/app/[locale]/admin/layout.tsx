import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ReactNode } from "react";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function AdminLayout({ children, params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Верхняя панель админки */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-bold text-lg text-gray-900">
              Admin Panel
            </Link>
            <nav className="hidden sm:flex items-center gap-4 text-sm font-medium">
              <Link
                href="/admin"
                className="text-gray-700 hover:text-black transition-colors"
              >
                {locale === "uk" ? "Дашборд" : "Дашборд"}
              </Link>
              <Link
                href="/admin/products"
                className="text-gray-700 hover:text-black transition-colors"
              >
                {locale === "uk" ? "Товари" : "Товары"}
              </Link>
              <Link
                href="/admin/orders"
                className="text-gray-700 hover:text-black transition-colors"
              >
                {locale === "uk" ? "Замовлення" : "Заказы"}
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-gray-700 hover:text-black transition-colors font-medium"
            >
              {locale === "uk" ? "← На сайт" : "← На сайт"}
            </Link>
            <AdminLogoutButton locale={locale} />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
