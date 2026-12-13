import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { PwaRegister } from "@/components/pwa/pwa-register";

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
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
        <div className="print:hidden pointer-events-none fixed right-4 bottom-3 z-30 rounded-full border border-border/80 bg-card/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground shadow-2xs backdrop-blur-xs">
          v0.0
        </div>
      </body>
    </html>
  );
}
