"use client";

import { useState } from "react";

// Minecraft character heads as CSS pixel art (8x8 grids)
const MC_CHARACTERS = [
  {
    id: "steve",
    name: "Steve",
    pixels: [
      "44444444",
      "4FFFF4F4",
      "FFFFFFFF",
      "FF8FF8FF",
      "FFFFFFFF",
      "F8FFFF8F",
      "FF8888FF",
      "44444444",
    ],
    colors: { "4": "#6B3A1F", F: "#C8956C", "8": "#FFFFFF" },
  },
  {
    id: "alex",
    name: "Alex",
    pixels: [
      "33333333",
      "3FFFF3F3",
      "FFFFFFFF",
      "FF2FF2FF",
      "FFFFFFFF",
      "F2FFFF2F",
      "FF2222FF",
      "33333333",
    ],
    colors: { "3": "#A0522D", F: "#F5C6A0", "2": "#4A8C3F" },
  },
  {
    id: "creeper",
    name: "Creeper",
    pixels: [
      "GGGGGGGG",
      "GGGGGGGG",
      "GDDGGDDG",
      "GGDDDDGG",
      "GGDGGDGG",
      "GDDDDDGG",
      "GDDGGDDG",
      "GGGGGGGG",
    ],
    colors: { G: "#4CAF50", D: "#1B5E20" },
  },
  {
    id: "skeleton",
    name: "Skeleton",
    pixels: [
      "88888888",
      "88888888",
      "8DD88DD8",
      "88DDDD88",
      "88888888",
      "88D88D88",
      "888DD888",
      "88888888",
    ],
    colors: { "8": "#E0E0E0", D: "#424242" },
  },
  {
    id: "enderman",
    name: "Enderman",
    pixels: [
      "DDDDDDDD",
      "DDDDDDDD",
      "PPDDDDPP",
      "DDDDDDDD",
      "DDDDDDDD",
      "DDDDDDDD",
      "DDDDDDDD",
      "DDDDDDDD",
    ],
    colors: { D: "#1A1A2E", P: "#E040FB" },
  },
  {
    id: "pig",
    name: "Pig",
    pixels: [
      "PPPPPPPP",
      "PPPPPPPP",
      "PPDDPPDD",
      "PPPPPPPP",
      "RRRRRRPP",
      "RDDRDDPP",
      "RRRRRRPP",
      "PPPPPPPP",
    ],
    colors: { P: "#F8BBD0", D: "#1A1A1A", R: "#E48F9A" },
  },
  {
    id: "zombie",
    name: "Zombie",
    pixels: [
      "44444444",
      "4GGGG4G4",
      "GGGGGGGG",
      "GGDGGDGG",
      "GGGGGGGG",
      "GDGGGGDG",
      "GGDDDDGG",
      "44444444",
    ],
    colors: { "4": "#2E5B1E", G: "#5B8C3E", D: "#1A1A1A" },
  },
  {
    id: "blaze",
    name: "Blaze",
    pixels: [
      "YY0000YY",
      "YOOOOOYY",
      "OODDDDOO",
      "OODDDDOO",
      "OOOOOOOO",
      "YOOOOOYY",
      "YYOOOOYY",
      "YYYOOYYY",
    ],
    colors: { Y: "#FF8F00", O: "#FFD54F", D: "#1A1A1A" },
  },
];

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const LETTER_COLORS = [
  "#E53935", "#D81B60", "#8E24AA", "#5E35B1", "#3949AB",
  "#1E88E5", "#039BE5", "#00ACC1", "#00897B", "#43A047",
  "#7CB342", "#C0CA33", "#FDD835", "#FFB300", "#FB8C00",
  "#F4511E", "#6D4C41", "#546E7A", "#E53935", "#D81B60",
  "#8E24AA", "#5E35B1", "#3949AB", "#1E88E5", "#039BE5",
  "#00ACC1",
];

export function PixelHead({ character, size = 32 }: { character: string; size?: number }) {
  const mc = MC_CHARACTERS.find((c) => c.id === character);
  if (!mc) return null;

  const px = size / 8;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ imageRendering: "pixelated" }}>
      {mc.pixels.map((row, y) =>
        row.split("").map((cell, x) => (
          <rect
            key={`${x}-${y}`}
            x={x * px}
            y={y * px}
            width={px}
            height={px}
            fill={mc.colors[cell] || "#000"}
          />
        ))
      )}
    </svg>
  );
}

export function AvatarDisplay({ avatar, size = 40 }: { avatar?: string; size?: number }) {
  if (!avatar) return <span style={{ fontSize: size * 0.6 }}>S</span>;

  const mc = MC_CHARACTERS.find((c) => c.id === avatar);
  if (mc) return <PixelHead character={avatar} size={size} />;

  // It's a letter
  const idx = LETTERS.indexOf(avatar);
  const bg = idx >= 0 ? LETTER_COLORS[idx] : "#546E7A";
  return (
    <div
      className="flex items-center justify-center font-bold text-white"
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        fontSize: size * 0.5,
        imageRendering: "pixelated",
        border: "2px solid rgba(0,0,0,0.3)",
      }}
    >
      {avatar}
    </div>
  );
}

export function AvatarPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (avatar: string) => void;
}) {
  const [tab, setTab] = useState<"characters" | "letters">(
    MC_CHARACTERS.some((c) => c.id === value) ? "characters" : LETTERS.includes(value) ? "letters" : "characters"
  );

  return (
    <div>
      <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
        Pick Avatar
      </label>

      {/* Tab toggle */}
      <div className="flex gap-2 mb-3">
        <button
          type="button"
          onClick={() => setTab("characters")}
          className={`border-4 px-3 py-1 text-sm font-bold uppercase transition-all ${
            tab === "characters"
              ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)] -translate-y-0.5"
              : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
          }`}
        >
          Characters
        </button>
        <button
          type="button"
          onClick={() => setTab("letters")}
          className={`border-4 px-3 py-1 text-sm font-bold uppercase transition-all ${
            tab === "letters"
              ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)] -translate-y-0.5"
              : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
          }`}
        >
          Letters
        </button>
      </div>

      {tab === "characters" ? (
        <div className="flex flex-wrap gap-2">
          {MC_CHARACTERS.map((mc) => (
            <button
              key={mc.id}
              type="button"
              onClick={() => onChange(mc.id)}
              className={`flex flex-col items-center gap-1 border-4 p-2 transition-all ${
                value === mc.id
                  ? "border-[oklch(0.7_0.2_85)] bg-[oklch(0.55_0.18_140)] -translate-y-1"
                  : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] hover:bg-[oklch(0.45_0.07_55)]"
              }`}
              style={{ imageRendering: "pixelated" }}
              title={mc.name}
            >
              <PixelHead character={mc.id} size={32} />
              <span className="text-[10px] font-bold text-[oklch(0.8_0.02_90)] uppercase">
                {mc.name}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {LETTERS.map((letter, i) => (
            <button
              key={letter}
              type="button"
              onClick={() => onChange(letter)}
              className={`h-10 w-10 border-4 text-lg font-bold transition-all ${
                value === letter
                  ? "border-[oklch(0.7_0.2_85)] -translate-y-1"
                  : "border-[oklch(0.3_0.04_55)] hover:border-[oklch(0.5_0.05_55)]"
              }`}
              style={{
                backgroundColor: LETTER_COLORS[i],
                color: "white",
                imageRendering: "pixelated",
              }}
            >
              {letter}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
