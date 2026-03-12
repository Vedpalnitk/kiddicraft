"use client";

import { useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";

type SortMode = "newest" | "oldest" | "alpha";

interface SearchSortBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  sort: SortMode;
  onSortChange: (mode: SortMode) => void;
  placeholder?: string;
}

const sortLabels: Record<SortMode, string> = {
  newest: "Newest",
  oldest: "Oldest",
  alpha: "A-Z",
};

const sortCycle: SortMode[] = ["newest", "oldest", "alpha"];

export function SearchSortBar({
  search,
  onSearchChange,
  sort,
  onSortChange,
  placeholder = "Search...",
}: SearchSortBarProps) {
  const cycleSort = () => {
    const idx = sortCycle.indexOf(sort);
    onSortChange(sortCycle[(idx + 1) % sortCycle.length]);
  };

  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[oklch(0.6_0.02_90)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] pl-9 pr-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.5_0.02_90)] focus:border-[oklch(0.7_0.15_200)] focus:outline-none"
          style={{ imageRendering: "pixelated" }}
        />
      </div>
      <button
        onClick={cycleSort}
        className="flex items-center gap-1 border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] px-3 py-2 text-sm font-bold text-[oklch(0.98_0_0)] uppercase hover:bg-[oklch(0.5_0.08_55)] transition-colors whitespace-nowrap"
        style={{ imageRendering: "pixelated" }}
        title={`Sort: ${sortLabels[sort]}`}
      >
        <ArrowUpDown className="h-4 w-4" />
        {sortLabels[sort]}
      </button>
    </div>
  );
}

export type { SortMode };

// Helper: apply search + sort to a list of items
export function filterAndSort<T extends { date: string }>(
  items: T[],
  search: string,
  sort: SortMode,
  searchFields: (item: T) => string[]
): T[] {
  let filtered = items;
  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = items.filter((item) =>
      searchFields(item).some((f) => f?.toLowerCase().includes(q))
    );
  }

  return [...filtered].sort((a, b) => {
    if (sort === "oldest") return new Date(a.date).getTime() - new Date(b.date).getTime();
    if (sort === "alpha") {
      const aName = searchFields(a)[0] || "";
      const bName = searchFields(b)[0] || "";
      return aName.localeCompare(bName);
    }
    return new Date(b.date).getTime() - new Date(a.date).getTime(); // newest
  });
}
