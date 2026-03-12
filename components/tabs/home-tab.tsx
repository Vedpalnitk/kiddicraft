"use client";

import { useState } from "react";
import { Plus, ChevronRight, Cake, TrendingUp, GraduationCap, Palette, Star } from "lucide-react";
import { CartoonCard, CartoonButton } from "../cartoon-card";
import { Mascot } from "../mascot";
import { AddChildForm } from "../add-child-form";

import { useData } from "@/lib/data-context";

import { differenceInYears, differenceInMonths, format } from "date-fns";

interface HomeTabProps {
  onNavigate: (tab: "growth" | "school" | "art" | "milestones") => void;
}

export function HomeTab({ onNavigate }: HomeTabProps) {
  const { data, selectedChildId, setSelectedChildId, getChildData } = useData();
  const [showAddChild, setShowAddChild] = useState(false);
  const selectedChild = selectedChildId ? getChildData(selectedChildId) : null;

  const getAge = (birthDate: string) => {
    const birth = new Date(birthDate);
    const years = differenceInYears(new Date(), birth);
    const months = differenceInMonths(new Date(), birth) % 12;
    if (years === 0) return `${months} months`;
    if (months === 0) return `${years} years`;
    return `${years}y ${months}m`;
  };

  const quickStats = selectedChild
    ? [
        {
          label: "Growth",
          value: selectedChild.growthRecords.length,
          Icon: TrendingUp,
          color: "diamond" as const,
          tab: "growth" as const,
        },
        {
          label: "School",
          value: selectedChild.schoolReports.length,
          Icon: GraduationCap,
          color: "gold" as const,
          tab: "school" as const,
        },
        {
          label: "Art",
          value: selectedChild.artworks.length,
          Icon: Palette,
          color: "grass" as const,
          tab: "art" as const,
        },
        {
          label: "Stars",
          value: selectedChild.milestones.length,
          Icon: Star,
          color: "redstone" as const,
          tab: "milestones" as const,
        },
      ]
    : [];

  if (data.children.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center animate-bounce-in">
        <Mascot mood="happy" size="lg" message="Welcome Miner!" />
        <h2 className="mt-6 text-3xl font-bold text-foreground uppercase tracking-wide">
          No Kids Yet
        </h2>
        <p className="mt-2 text-xl text-muted-foreground">
          Start tracking your little miner!
        </p>
        <CartoonButton
          color="grass"
          onClick={() => setShowAddChild(true)}
          className="mt-6"
        >
          <span className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Child
          </span>
        </CartoonButton>
        {showAddChild && <AddChildForm onClose={() => setShowAddChild(false)} />}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4 animate-slide-up">
      {/* Child Selector */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        {data.children.map((child) => (
          <CartoonCard
            key={child.id}
            color={selectedChildId === child.id ? "grass" : "dirt"}
            onClick={() => {
              if (selectedChildId !== child.id) {
                setSelectedChildId(child.id);
              }
            }}
            className={`flex-shrink-0 !p-3 ${
              selectedChildId === child.id ? "enchant-glow" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl leading-none">{child.avatar || "S"}</span>
              <span className="text-sm font-bold uppercase truncate max-w-[80px]">
                {child.nickname || child.name}
              </span>
            </div>
          </CartoonCard>
        ))}
        <CartoonButton
          color="stone"
          onClick={() => setShowAddChild(true)}
          className="!px-3 !py-2 flex-shrink-0"
        >
          <span className="flex items-center gap-1 text-sm">
            <Plus className="h-4 w-4" />
            Add
          </span>
        </CartoonButton>
      </div>

      {/* Selected Child Card - Like a Minecraft sign */}
      {selectedChild?.child && (
        <CartoonCard
          color="dirt"
          animated={false}
          className="relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 text-8xl opacity-20">
            {selectedChild.child.avatar || "S"}
          </div>
          <div className="relative">
            <h2 className="text-3xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">
              {selectedChild.child.name}
            </h2>
            {selectedChild.child.nickname && (
              <p className="text-xl text-[oklch(0.8_0.02_90)]">
                &quot;{selectedChild.child.nickname}&quot;
              </p>
            )}
            <div className="mt-3 flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Cake className="h-5 w-5 text-[oklch(0.7_0.2_85)]" />
                <span className="font-bold text-[oklch(0.9_0_0)] text-lg">
                  {format(new Date(selectedChild.child.birthDate), "MMM d, yyyy")}
                </span>
              </div>
              <div className="border-4 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] px-3 py-1 enchant-glow">
                <span className="text-base font-bold text-[oklch(0.98_0_0)] uppercase relative z-10">
                  {getAge(selectedChild.child.birthDate)} old
                </span>
              </div>
            </div>
          </div>
        </CartoonCard>
      )}

      {/* Quick Stats - Like inventory slots */}
      <div className="grid grid-cols-2 gap-4">
        {quickStats.map((stat) => (
          <CartoonCard
            key={stat.label}
            color={stat.color}
            onClick={() => onNavigate(stat.tab)}
            className="animate-bounce-in"
          >
            <div className="flex items-center justify-between">
              <div>
                <stat.Icon className="h-6 w-6 text-[oklch(0.9_0_0)]" />
                <p className="mt-2 text-3xl font-bold text-[oklch(0.98_0_0)]">
                  {stat.value}
                </p>
                <p className="text-base font-bold text-[oklch(0.8_0.02_90)] uppercase">{stat.label}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-[oklch(0.8_0.02_90)]" />
            </div>
          </CartoonCard>
        ))}
      </div>

      {/* Recent Activity */}
      {selectedChild && selectedChild.milestones.length > 0 && (
        <div>
          <h3 className="mb-3 text-xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">
            Recent Achievements
          </h3>
          <div className="space-y-3">
            {selectedChild.milestones.slice(0, 3).map((milestone) => (
              <CartoonCard
                key={milestone.id}
                color="gold"
                className="animate-slide-up"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center border-4 border-[oklch(0.5_0.15_85)] bg-[oklch(0.7_0.2_85)]">
                    <Star className="h-5 w-5 text-[oklch(0.98_0_0)]" fill="currentColor" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-[oklch(0.98_0_0)] text-lg uppercase">
                      {milestone.title}
                    </p>
                    <p className="text-base text-[oklch(0.8_0.02_90)]">
                      {format(new Date(milestone.date), "MMM d, yyyy")}
                    </p>
                  </div>
                </div>
              </CartoonCard>
            ))}
          </div>
        </div>
      )}

      {showAddChild && <AddChildForm onClose={() => setShowAddChild(false)} />}
    </div>
  );
}
