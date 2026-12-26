import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, parseLang } from "@/lib/i18n";

/**
 * Next.js 16 proxy — sets the `df_lang` cookie when a page is opened with
 * `?lang=en` (or `?lang=ko`) so the English UI is available for press/blog
 * captures without changing the Korean default.
 */
export function proxy(request: NextRequest) {
  const langParam = request.nextUrl.searchParams.get("lang");
  if (langParam === "en" || langParam === "ko") {
    const lang = parseLang(langParam);
    const headers = new Headers(request.headers);
    const existing = headers.get("cookie") ?? "";
    const kept = existing
      .split(/;\s*/)
      .filter((c) => c && !c.startsWith(`${LANG_COOKIE}=`))
      .join("; ");
    headers.set("cookie", kept ? `${kept}; ${LANG_COOKIE}=${lang}` : `${LANG_COOKIE}=${lang}`);

    const response = NextResponse.next({ request: { headers } });
    response.cookies.set(LANG_COOKIE, lang, {
      sameSite: "lax", secure: process.env.NODE_ENV === "production", httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|videos|covers|subs|.*\\..*).*)"],
};
