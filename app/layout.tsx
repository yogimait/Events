import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sydney Event Discovery",
  description:
    "Automated Sydney event discovery platform with admin dashboard and email lead capture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-zinc-200 bg-white/70 backdrop-blur dark:bg-black/70">
            <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
              <Link href="/events" className="flex items-center gap-2">
                <span className="text-lg font-semibold tracking-tight">
                  Loud World Events
                </span>
                <span className="hidden text-xs text-zinc-500 sm:inline">
                  Sydney
                </span>
              </Link>
              <div className="flex items-center gap-4 text-sm font-medium">
                <Link
                  href="/events"
                  className="text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
                >
                  Events
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-full border border-zinc-200 px-3 py-1.5 text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
                >
                  Admin Dashboard
                </Link>
              </div>
            </nav>
          </header>
          <main className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <footer className="border-t border-zinc-200 bg-white/70 py-4 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-black/70">
            Sydney Event Discovery Platform &middot; Powered by Supabase & Next.js
          </footer>
        </div>
      </body>
    </html>
  );
}

