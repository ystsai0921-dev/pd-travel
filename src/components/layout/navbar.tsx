"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Briefcase, Languages, PlaneTakeoff } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const isSubPage = pathname !== "/";

  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          {isSubPage && (
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回行程主頁</span>
            </Link>
          )}

          <Link href="/" className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="PD TRAVEL Logo"
              width={48}
              height={48}
              className="h-11 w-11 rounded-xl object-cover shadow-sm ring-1 ring-slate-900/10 sm:h-12 sm:w-12"
            />
            <span className="text-xl font-extrabold tracking-wider text-slate-900 sm:text-2xl">
              PD TRAVEL
            </span>
          </Link>
        </div>

        <nav className="flex items-center gap-2" aria-label="主導航列">
          <Link
            href="/deals"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              pathname.startsWith("/deals")
                ? "border-sky-600 bg-sky-600 text-white"
                : "border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100"
            }`}
          >
            <PlaneTakeoff className="h-4 w-4" />
            <span>✈️ 找便宜機票/車票</span>
          </Link>
          <Link
            href="/language"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              pathname.startsWith("/language")
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
            }`}
          >
            <Languages className="h-4 w-4" />
            <span>🗣️ 旅遊英語/外語速成</span>
          </Link>
          <Link
            href="/utilities"
            className={`hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition md:inline-flex ${
              pathname.startsWith("/utilities")
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-border bg-secondary text-slate-800 hover:bg-slate-200"
            }`}
          >
            <Briefcase className="h-4 w-4" />
            <span>🧰 工具箱</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
