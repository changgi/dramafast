import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, parseLang } from "@/lib/i18n";
import {
  applySecurityHeaders,
  blockedResponse,
  checkRateLimit,
  clientIp,
  inspectRequest,
  logBlocked,
} from "@/lib/security/defense";

/**
 * Next.js 16 proxy —
 *  1) Firewall Map+ v5.0.0 공통 방어 계층: 악성 스캐너 경로 · SQLi/XSS 프로브 · 스캐너 UA 차단
 *  2) `df_lang` 쿠키: 페이지가 `?lang=en`(또는 `?lang=ko`)로 열리면 영어 UI 를 켠다(한국어 기본 유지).
 */
export function proxy(request: NextRequest) {
  const verdict = inspectRequest(request.nextUrl.href, request.headers.get("user-agent"));
  if (verdict.blocked) {
    const rl = checkRateLimit(clientIp(request.headers));
    logBlocked(request.method, request.nextUrl.pathname, verdict.rule, rl.limited);
    return blockedResponse(verdict, rl);
  }

  // API 경로는 언어 쿠키를 다루지 않는다(이전 matcher 에서 api 를 빼 두었던 동작 유지).
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return applySecurityHeaders(NextResponse.next());
  }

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
    return applySecurityHeaders(response);
  }
  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  // 정적 미디어(videos·covers·subs)와 빌드 자산만 빼고 모든 경로를 방어 계층으로 통과시킨다.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|videos/|covers/|subs/).*)"],
};
