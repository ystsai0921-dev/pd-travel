"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Compass, Languages, PlaneTakeoff } from "lucide-react";

const TABS = [
  { href: "/", label: "行程", icon: Compass, match: (p: string) => p === "/" },
  {
    href: "/deals",
    label: "找機票",
    icon: PlaneTakeoff,
    match: (p: string) => p.startsWith("/deals"),
  },
  {
    href: "/language",
    label: "學外語",
    icon: Languages,
    match: (p: string) => p.startsWith("/language"),
  },
  {
    href: "/utilities",
    label: "工具箱",
    icon: Briefcase,
    match: (p: string) => p.startsWith("/utilities"),
  },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="手機底部導覽列"
      className="print:hidden fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid max-w-lg grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match(pathname);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition active:scale-95 ${
                active ? "text-sky-600" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                  active ? "bg-sky-100 text-sky-700" : ""
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
              </span>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
