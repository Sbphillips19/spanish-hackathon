import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Spanish that Learns You",
  description: "An AI-powered Spanish learning companion that adapts to your unique interests and learning style",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors`}
      >
        <div className="relative min-h-screen overflow-x-hidden">
          <div className="pointer-events-none fixed inset-0 -z-10">
            <div className="absolute -top-8 right-[-10%] h-[420px] w-[420px] rounded-full bg-gradient-to-br from-orange-200/60 via-pink-200/70 to-purple-200/60 blur-3xl dark:from-orange-500/20 dark:via-pink-500/20 dark:to-purple-500/20" />
            <div className="absolute bottom-[10%] left-[-15%] h-[360px] w-[360px] rounded-full bg-gradient-to-br from-amber-200/70 via-orange-200/60 to-emerald-200/60 blur-3xl dark:from-amber-500/20 dark:via-orange-500/20 dark:to-emerald-500/20" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.9)_0%,_rgba(255,255,255,0)_60%)] dark:bg-[radial-gradient(circle_at_top,_rgba(24,24,27,0.8)_0%,_rgba(24,24,27,0)_65%)]" />
          </div>
          <div className="pointer-events-none fixed inset-0 -z-10 mix-blend-soft-light opacity-[0.15] dark:opacity-[0.1]" aria-hidden>
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2240%22%20height=%2240%22%20viewBox=%220%200%2040%2040%22><path%20fill=%22none%22%20stroke=%22%23d4d4d8%22%20stroke-opacity=%220.35%22%20stroke-width=%220.5%22%20d=%22M0%2020h40M20%200v40%22/></svg>')] dark:bg-[url('data:image/svg+xml;utf8,<svg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2240%22%20height=%2240%22%20viewBox=%220%200%2040%2040%22><path%20fill=%22none%22%20stroke=%22%23454545%22%20stroke-opacity=%220.2%22%20stroke-width=%220.5%22%20d=%22M0%2020h40M20%200v40%22/></svg>')]" />
          </div>

          <div className="relative flex min-h-screen flex-col">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
