import { NextResponse, type NextRequest } from "next/server";
import {
  decodeAdminSession,
  getAdminSessionCookieName,
  readAdminSessionConfig,
} from "@/lib/admin-session";
import { updateSession } from "@/utils/supabase/middleware";

const ADMIN_LOGIN_PATH = "/admin/login";
const ADMIN_HOME_PATH = "/admin";

function buildAdminRedirect(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return url;
}

function copyResponseCookies(source: NextResponse, target: NextResponse) {
  source.cookies.getAll().forEach((cookie) => {
    target.cookies.set(cookie);
  });
}

export async function proxy(request: NextRequest) {
  const supabaseResponse = await updateSession(request);
  const { pathname } = request.nextUrl;
  const isAdminRoute = pathname.startsWith("/admin");

  if (!isAdminRoute) {
    return supabaseResponse;
  }

  const isLoginRoute = pathname === ADMIN_LOGIN_PATH;
  const { email, sessionSecret } = readAdminSessionConfig();
  const token = request.cookies.get(getAdminSessionCookieName())?.value;
  const session =
    email && sessionSecret
      ? await decodeAdminSession(token, sessionSecret)
      : null;
  const hasValidAdminSession = Boolean(session && session.email === email);

  if (isLoginRoute) {
    if (hasValidAdminSession) {
      const response = NextResponse.redirect(
        buildAdminRedirect(request, ADMIN_HOME_PATH),
      );
      copyResponseCookies(supabaseResponse, response);
      return response;
    }

    return supabaseResponse;
  }

  if (!hasValidAdminSession) {
    const response = NextResponse.redirect(
      buildAdminRedirect(request, ADMIN_LOGIN_PATH),
    );
    copyResponseCookies(supabaseResponse, response);
    return response;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
