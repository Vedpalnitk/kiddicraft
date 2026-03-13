"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Pickaxe, LogIn, UserPlus } from "lucide-react";
import { CartoonButton } from "./cartoon-card";

export function LoginScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    let err: string | null;
    if (mode === "register") {
      if (!name.trim()) { setError("Name is required"); setLoading(false); return; }
      err = await register(name.trim(), email.trim(), password);
    } else {
      err = await login(email.trim(), password);
    }

    if (err) setError(err);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{
      background: "linear-gradient(180deg, oklch(0.35 0.08 200) 0%, oklch(0.25 0.06 200) 50%, oklch(0.3 0.1 140) 100%)"
    }}>
      <div
        className="w-full max-w-sm border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-8"
        style={{
          imageRendering: 'pixelated',
          boxShadow: 'inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)'
        }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div
            className="inline-flex h-16 w-16 items-center justify-center border-4 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] mb-4"
            style={{ imageRendering: 'pixelated' }}
          >
            <Pickaxe className="h-8 w-8 text-[oklch(0.98_0_0)]" />
          </div>
          <h1 className="text-3xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wider">
            KiddiCraft
          </h1>
          <p className="text-base text-[oklch(0.7_0.02_90)] mt-1">
            Track Your Little Miner
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-2 mb-6">
          <button
            type="button"
            onClick={() => { setMode("login"); setError(""); }}
            className={`flex-1 border-4 px-3 py-2 text-base font-bold uppercase transition-all ${
              mode === "login"
                ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)] -translate-y-1"
                : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setError(""); }}
            className={`flex-1 border-4 px-3 py-2 text-base font-bold uppercase transition-all ${
              mode === "register"
                ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)] -translate-y-1"
                : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required={mode === "register"}
                className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="miner@kiddicraft.com"
              required
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Secret passphrase"
              required
              minLength={4}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
            />
          </div>

          {error && (
            <div className="border-4 border-[oklch(0.4_0.18_25)] bg-[oklch(0.55_0.22_25)] px-4 py-2 text-base font-bold text-[oklch(0.98_0_0)]">
              {error}
            </div>
          )}

          <CartoonButton type="submit" color="grass" className="w-full" disabled={loading}>
            <span className="flex items-center justify-center gap-2">
              {mode === "login" ? <LogIn className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
              {loading ? "Loading..." : mode === "login" ? "Enter World" : "Create Account"}
            </span>
          </CartoonButton>
        </form>
      </div>
    </div>
  );
}
