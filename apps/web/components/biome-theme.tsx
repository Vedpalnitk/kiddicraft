"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Settings } from "lucide-react";
import { playBlockPlace } from "@/lib/sounds";

type BiomeId = "forest" | "desert" | "ocean" | "nether";

interface BiomeTheme {
  id: BiomeId;
  name: string;
  emoji: string;
  sky: string;
  headerBg: string;
  headerBorder: string;
  navBg: string;
  navBorder: string;
}

const biomes: BiomeTheme[] = [
  {
    id: "forest",
    name: "Forest",
    emoji: "🌲",
    sky: "oklch(0.75 0.12 220)",
    headerBg: "oklch(0.45 0.08 55)",
    headerBorder: "oklch(0.3 0.04 55)",
    navBg: "oklch(0.45 0.08 55)",
    navBorder: "oklch(0.3 0.04 55)",
  },
  {
    id: "desert",
    name: "Desert",
    emoji: "🏜️",
    sky: "oklch(0.82 0.08 80)",
    headerBg: "oklch(0.55 0.1 70)",
    headerBorder: "oklch(0.4 0.08 65)",
    navBg: "oklch(0.55 0.1 70)",
    navBorder: "oklch(0.4 0.08 65)",
  },
  {
    id: "ocean",
    name: "Ocean",
    emoji: "🌊",
    sky: "oklch(0.6 0.15 230)",
    headerBg: "oklch(0.35 0.1 240)",
    headerBorder: "oklch(0.25 0.08 240)",
    navBg: "oklch(0.35 0.1 240)",
    navBorder: "oklch(0.25 0.08 240)",
  },
  {
    id: "nether",
    name: "Nether",
    emoji: "🔥",
    sky: "oklch(0.3 0.12 25)",
    headerBg: "oklch(0.25 0.08 15)",
    headerBorder: "oklch(0.18 0.06 15)",
    navBg: "oklch(0.25 0.08 15)",
    navBorder: "oklch(0.18 0.06 15)",
  },
];

interface BiomeContextType {
  biome: BiomeTheme;
  setBiome: (id: BiomeId) => void;
}

const BiomeContext = createContext<BiomeContextType>({
  biome: biomes[0],
  setBiome: () => {},
});

export function useBiome() {
  return useContext(BiomeContext);
}

export function BiomeProvider({ children }: { children: ReactNode }) {
  const [biomeId, setBiomeId] = useState<BiomeId>("forest");

  useEffect(() => {
    const saved = localStorage.getItem("kiddicraft-biome");
    if (saved && biomes.some((b) => b.id === saved)) {
      setBiomeId(saved as BiomeId);
    }
  }, []);

  const biome = biomes.find((b) => b.id === biomeId) || biomes[0];

  const setBiome = (id: BiomeId) => {
    setBiomeId(id);
    localStorage.setItem("kiddicraft-biome", id);
  };

  // Apply CSS variables
  useEffect(() => {
    document.documentElement.style.setProperty("--biome-sky", biome.sky);
    document.documentElement.style.setProperty("--biome-header-bg", biome.headerBg);
    document.documentElement.style.setProperty("--biome-header-border", biome.headerBorder);
    document.documentElement.style.setProperty("--biome-nav-bg", biome.navBg);
    document.documentElement.style.setProperty("--biome-nav-border", biome.navBorder);
  }, [biome]);

  return (
    <BiomeContext.Provider value={{ biome, setBiome }}>
      {children}
    </BiomeContext.Provider>
  );
}

export function BiomeSelector({ onClick }: { onClick?: () => void }) {
  return (
    <button
      onClick={() => {
        playBlockPlace();
        onClick?.();
      }}
      className="flex h-10 w-10 items-center justify-center border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.5_0.02_250)] transition-all hover:-translate-y-0.5 active:translate-y-0.5"
      style={{
        imageRendering: "pixelated",
        boxShadow: "inset -2px -2px 0 oklch(0.4 0.01 250), inset 2px 2px 0 oklch(0.6 0.02 250)",
      }}
    >
      <Settings className="h-5 w-5 text-[oklch(0.98_0_0)]" />
    </button>
  );
}
