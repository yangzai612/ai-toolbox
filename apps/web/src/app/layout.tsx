import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI 工具台',
  description: '一个简单好用的 AI 小工具集合',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[color:var(--background)] text-[color:var(--foreground)]">
        <header className="border-b border-[color:var(--border)] sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-[color:var(--background)]/70">
          <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
            <Link href="/" className="font-semibold tracking-tight">
              AI 工具台
            </Link>
            <nav className="flex items-center gap-4 text-sm text-[color:var(--muted-foreground)]">
              <Link href="/" className="hover:text-[color:var(--foreground)]">
                工具
              </Link>
              <Link href="/history" className="hover:text-[color:var(--foreground)]">
                历史
              </Link>
              <Link href="/settings" className="hover:text-[color:var(--foreground)]">
                设置
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">
          <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
        </main>
        <footer className="border-t border-[color:var(--border)]">
          <div className="mx-auto max-w-6xl px-4 h-12 flex items-center text-xs text-[color:var(--muted-foreground)]">
            AI Toolbox · MVP
          </div>
        </footer>
      </body>
    </html>
  );
}
