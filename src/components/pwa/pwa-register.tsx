"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function PwaRegister() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration errors in restricted contexts
      });
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="print:hidden border-b border-amber-300 bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-950">
      <span className="inline-flex items-center gap-1.5">
        <WifiOff className="h-3.5 w-3.5" />
        目前處於離線模式：已啟用 PWA 快取，打包清單與匯率退稅計算機仍可正常使用。
      </span>
    </div>
  );
}
