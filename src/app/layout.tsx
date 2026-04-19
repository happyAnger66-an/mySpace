import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Providers } from "@/app/providers";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteName, getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: siteName,
    template: `%s · ${siteName}`,
  },
  description: "基于 Next.js 的个人博客",
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Providers>
          <header className="border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur">
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 px-4 py-4">
              <Link
                href="/"
                className="text-lg font-semibold text-[var(--foreground)]"
              >
                {siteName}
              </Link>
              <div className="flex flex-wrap items-center justify-end gap-4 sm:gap-6">
                <nav className="flex flex-wrap gap-4 text-sm text-[var(--muted)]">
                  <Link href="/" className="hover:text-[var(--accent)]">
                    首页
                  </Link>
                  <Link href="/#categories" className="hover:text-[var(--accent)]">
                    文章分类
                  </Link>
                  <Link href="/tags" className="hover:text-[var(--accent)]">
                    标签
                  </Link>
                  <Link href="/about" className="hover:text-[var(--accent)]">
                    个人介绍
                  </Link>
                </nav>
                <ThemeToggle variant="header" />
              </div>
            </div>
          </header>
          <main className="mx-auto max-w-3xl px-4 py-10">{children}</main>
          <footer className="border-t border-[var(--border)] py-8 text-center text-sm text-[var(--muted)]">
            {siteName}
          </footer>
        </Providers>
      </body>
    </html>
  );
}
