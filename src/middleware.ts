import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const ADMIN_COOKIE_NAME = "admin_session";

const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Проверяем, является ли путь админским (с учетом локали: /uk/admin/... или /ru/admin/...)
  const isAdminPath = /^\/(uk|ru)\/admin(\/.*)?$/.test(pathname);
  const isLoginPath = /^\/(uk|ru)\/admin\/login(\/.*)?$/.test(pathname);

  if (isAdminPath && !isLoginPath) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;

    if (!token) {
      const localeMatch = pathname.match(/^\/(uk|ru)/);
      const locale = localeMatch ? localeMatch[1] : routing.defaultLocale;
      const loginUrl = new URL(`/${locale}/admin/login`, request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|images|.*\\..*).*)"],
};
