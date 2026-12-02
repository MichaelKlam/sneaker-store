import { setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import ProductsTable from "@/components/admin/ProductsTable";

export function generateStaticParams() {
  return ["uk", "ru"];
}

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function AdminProductsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    redirect(`/${locale}/admin/login`);
  }

  return <ProductsTable locale={locale} />;
}
