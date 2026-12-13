"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import {
  findAirportByCode,
  searchAirports,
  type AirportEntry,
} from "@/lib/airports";
import { Input } from "@/components/ui/input";

interface AirportComboboxProps {
  value: string; // 3-letter IATA code (e.g. TPE)
  onChange: (code: string) => void;
  placeholder?: string;
}

export function AirportCombobox({
  value,
  onChange,
  placeholder = "輸入代碼 (TPE) 或中文 (東京)",
}: AirportComboboxProps) {
  const matched = findAirportByCode(value);
  const [inputText, setInputText] = useState<string>(
    matched ? `${matched.code} ${matched.cityZh}` : value
  );
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Sync display when parent changes value (e.g., clicking a popular route preset)
  useEffect(() => {
    const found = findAirportByCode(value);
    setInputText(found ? `${found.code} ${found.cityZh}` : value);
  }, [value]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const results = searchAirports(inputText);

  function selectEntry(entry: AirportEntry) {
    onChange(entry.code);
    setInputText(`${entry.code} ${entry.cityZh}`);
    setOpen(false);
  }

  function handleBlur() {
    // Small delay so clicking dropdown item fires first
    setTimeout(() => {
      if (!open) return;
      const trimmed = inputText.trim();
      const exact = findAirportByCode(trimmed.split(/\s+/)[0] ?? "");
      if (exact) {
        onChange(exact.code);
        setInputText(`${exact.code} ${exact.cityZh}`);
      } else if (results.length > 0) {
        selectEntry(results[0]);
      }
      setOpen(false);
    }, 150);
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={inputText}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(0);
          }}
          onChange={(e) => {
            const val = e.target.value;
            setInputText(val);
            setOpen(true);
            setActiveIndex(0);
            // If user typed exact 3-letter IATA code, propagate immediately
            const exact = findAirportByCode(val);
            if (exact) {
              onChange(exact.code);
            }
          }}
          onKeyDown={(e) => {
            if (!open) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((i) => Math.min(results.length - 1, i + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((i) => Math.max(0, i - 1));
            } else if (e.key === "Enter" && results[activeIndex]) {
              e.preventDefault();
              selectEntry(results[activeIndex]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          onBlur={handleBlur}
          placeholder={placeholder}
          className="bg-white pl-8"
        />
      </div>

      {/* Helper caption showing resolved Chinese airport name */}
      {matched && !open && (
        <p className="mt-1 truncate text-[11px] text-muted-foreground">
          {matched.airportZh} · {matched.countryZh}
        </p>
      )}

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-1 max-h-60 w-full min-w-[240px] overflow-y-auto rounded-xl border border-border bg-white p-1 shadow-lg">
          {results.length === 0 ? (
            <div className="px-3 py-2 text-xs text-muted-foreground">
              找不到相符的機場代碼或地點，請試試「東京」、「TPE」、「首爾」
            </div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.code}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectEntry(item);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                  idx === activeIndex
                    ? "bg-sky-50 text-sky-950"
                    : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-slate-900">
                      {item.cityZh} · {item.airportZh}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {item.countryZh}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-slate-900 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                  {item.code}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
