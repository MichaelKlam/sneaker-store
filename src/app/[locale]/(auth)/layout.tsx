import { setRequestLocale } from "next-intl/server";
import { ReactNode } from "react";

export function generateStaticParams() {
  return ["uk", "ru"];
}

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function AuthLayout({ children, params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <div className="flex-1 flex flex-col">{children}</div>;
}
