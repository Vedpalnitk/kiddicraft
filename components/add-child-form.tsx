"use client";

import { useState } from "react";
import { X, Pickaxe, Sparkles } from "lucide-react";
import { CartoonButton } from "./cartoon-card";
import { useData } from "@/lib/data-context";
import { Confetti } from "./floating-decorations";

interface AddChildFormProps {
  onClose: () => void;
}

// Minecraft-style character avatars
const avatarOptions = ["S", "A", "C", "Z", "E", "M", "J", "K"];
const colorOptions = [
  { name: "Grass", value: "grass" },
  { name: "Diamond", value: "diamond" },
  { name: "Gold", value: "gold" },
  { name: "Redstone", value: "redstone" },
  { name: "Stone", value: "stone" },
  { name: "Dirt", value: "dirt" },
];

const colorBg: Record<string, string> = {
  grass: "oklch(0.55 0.18 140)",
  diamond: "oklch(0.7 0.15 200)",
  gold: "oklch(0.7 0.2 85)",
  redstone: "oklch(0.55 0.22 25)",
  stone: "oklch(0.5 0.02 250)",
  dirt: "oklch(0.45 0.08 55)",
};

export function AddChildForm({ onClose }: AddChildFormProps) {
  const { addChild } = useData();
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [avatar, setAvatar] = useState(avatarOptions[0]);
  const [favoriteColor, setFavoriteColor] = useState("grass");
  const [showConfetti, setShowConfetti] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !birthDate) return;

    addChild({
      name,
      nickname: nickname || undefined,
      birthDate,
      avatar,
      favoriteColor,
    });

    setShowConfetti(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <>
      <Confetti trigger={showConfetti} />
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[oklch(0.1_0_0)]/70 p-4">
        <div 
          className="w-full max-w-md animate-bounce-in border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-6"
          style={{ 
            imageRendering: 'pixelated',
            boxShadow: 'inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)'
          }}
        >
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Pickaxe className="h-6 w-6 text-[oklch(0.7_0.2_85)]" />
              <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">
                Add Miner
              </h2>
            </div>
            <button
              onClick={onClose}
              className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.55_0.22_25)] p-2 transition-all hover:bg-[oklch(0.6_0.22_25)] active:translate-y-0.5"
            >
              <X className="h-5 w-5 text-[oklch(0.98_0_0)]" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Avatar Selection - Like selecting a skin */}
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Pick Avatar
              </label>
              <div className="flex flex-wrap gap-2">
                {avatarOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAvatar(opt)}
                    className={`h-12 w-12 border-4 text-xl font-bold transition-all ${
                      avatar === opt
                        ? "border-[oklch(0.7_0.2_85)] bg-[oklch(0.55_0.18_140)] -translate-y-1 text-[oklch(0.98_0_0)]"
                        : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)] hover:bg-[oklch(0.45_0.07_55)]"
                    }`}
                    style={{ imageRendering: 'pixelated' }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter name"
                required
                className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>

            {/* Nickname */}
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Nickname
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Optional"
                className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>

            {/* Birth Date */}
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Birth Date *
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                required
                className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>

            {/* Favorite Block Color */}
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Favorite Block
              </label>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setFavoriteColor(color.value)}
                    className={`border-4 px-3 py-2 text-base font-bold uppercase transition-all ${
                      favoriteColor === color.value
                        ? "border-[oklch(0.98_0_0)] -translate-y-1"
                        : "border-[oklch(0.3_0.04_55)]"
                    }`}
                    style={{
                      backgroundColor: colorBg[color.value],
                      color: "oklch(0.98 0 0)",
                      imageRendering: 'pixelated',
                    }}
                  >
                    {color.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <CartoonButton
                type="button"
                color="stone"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </CartoonButton>
              <CartoonButton
                type="submit"
                color="grass"
                className="flex-1"
                disabled={!name || !birthDate}
              >
                <span className="flex items-center justify-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Create
                </span>
              </CartoonButton>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
