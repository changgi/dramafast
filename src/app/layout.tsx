import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { BottomNav } from "@/components/bottom-nav";
import { LangProvider } from "@/components/lang-provider";
import { LANG_COOKIE, parseLang } from "@/lib/i18n";
import { site } from "@/lib/site";
import "./globals.css";

const defaultTitle = `${site.name} — ${site.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: defaultTitle,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author }],
  creator: site.author,
  keywords: [
    "숏드라마",
    "세로형 드라마",
    "short drama",
    "vertical drama",
    "DramaFast",
    "코인",
    "VIP",
    "스트리밍",
  ],
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: site.name,
  },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: defaultTitle,
    description: site.description,
    locale: site.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: site.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const lang = parseLang(cookieStore.get(LANG_COOKIE)?.value);

  return (
    <html lang={lang}>
      <body className="bg-black text-paper antialiased">
        <LangProvider lang={lang}>
          <div className="relative mx-auto min-h-dvh w-full max-w-shell bg-ink shadow-[0_0_100px_rgba(0,0,0,0.9)]">
            {children}
            <BottomNav />
          </div>
        </LangProvider>
      </body>
    </html>
  );
}
