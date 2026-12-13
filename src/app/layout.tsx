import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { PwaRegister } from "@/components/pwa/pwa-register";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f172a",
};

export const metadata: Metadata = {
  title: "PD Travel — 一站式 AI 旅遊情報與語言速成網",
  description:
    "結合 MCP 多模組即時情報：極致比價與交通攻略、景點美食、人潮避坑雷達與情境式旅遊英語／當地語言口說實戰。",
  icons: {
    icon: [
      { url: "/logo.png?v=2", sizes: "512x512", type: "image/png" },
      { url: "/icon.png?v=2", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/logo.png?v=2",
    apple: "/apple-icon.png?v=2",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <PwaRegister />
        <Navbar />
        <main className="mx-auto max-w-6xl px-3.5 pt-4 pb-24 sm:px-6 sm:py-8 md:pb-10">
          {children}
        </main>
        <MobileBottomNav />
        <div className="print:hidden pointer-events-none fixed right-3 bottom-16 z-30 rounded-full border border-border/80 bg-card/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground shadow-2xs backdrop-blur-xs md:right-4 md:bottom-3">
          v0.1
        </div>
      </body>
    </html>
  );
}
