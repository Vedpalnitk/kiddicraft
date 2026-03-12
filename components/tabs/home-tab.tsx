"use client";

import { useState, useMemo } from "react";
import { Plus, ChevronRight, ChevronDown, ChevronUp, Cake, TrendingUp, GraduationCap, Palette, Star } from "lucide-react";
import { CartoonCard, CartoonButton } from "../cartoon-card";
import { Mascot } from "../mascot";
import { AddChildForm } from "../add-child-form";
import { AvatarDisplay } from "../avatar-picker";
import { RemindersSection } from "../reminders-section";

import { useData } from "@/lib/data-context";
import type { Child } from "@/lib/types";

import { differenceInYears, differenceInMonths, format } from "date-fns";

type EditingChild = Child | null;

interface HomeTabProps {
  onNavigate: (tab: "growth" | "school" | "art" | "milestones") => void;
}

export function HomeTab({ onNavigate }: HomeTabProps) {
  const { data, selectedChildId, setSelectedChildId, getChildData } = useData();
  const [showAddChild, setShowAddChild] = useState(false);
  const [editingChild, setEditingChild] = useState<EditingChild>(null);
  const [showAllTimeline, setShowAllTimeline] = useState(false);
  const selectedChild = selectedChildId ? getChildData(selectedChildId) : null;

  const getAge = (birthDate: string) => {
    const birth = new Date(birthDate);
    const years = differenceInYears(new Date(), birth);
    const months = differenceInMonths(new Date(), birth) % 12;
    if (years === 0) return `${months} months`;
    if (months === 0) return `${years} years`;
    return `${years}y ${months}m`;
  };

  // Unified timeline: merge all records, sorted newest-first, limit 12
  const timeline = useMemo(() => {
    if (!selectedChild) return [];
    type TimelineItem = { id: string; type: "growth" | "school" | "art" | "milestones"; date: string; title: string; subtitle?: string };
    const items: TimelineItem[] = [];

    selectedChild.growthRecords.forEach((r) =>
      items.push({ id: r.id, type: "growth", date: r.date, title: `${r.height}cm / ${r.weight}kg`, subtitle: r.notes })
    );
    selectedChild.schoolReports.forEach((r) =>
      items.push({ id: r.id, type: "school", date: r.date, title: r.title, subtitle: r.grade ? `Grade: ${r.grade}` : r.subject })
    );
    selectedChild.artworks.forEach((a) =>
      items.push({ id: a.id, type: "art", date: a.date, title: a.title, subtitle: a.category })
    );
    selectedChild.milestones.forEach((m) =>
      items.push({ id: m.id, type: "milestones", date: m.date, title: m.title, subtitle: m.description })
    );

    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 12);
  }, [selectedChild]);

  const timelineColors = {
    growth: "diamond" as const,
    school: "gold" as const,
    art: "grass" as const,
    milestones: "redstone" as const,
  };
  const timelineIcons = {
    growth: TrendingUp,
    school: GraduationCap,
    art: Palette,
    milestones: Star,
  };

  const quickStats = selectedChild
    ? [
        { label: "Growth", value: selectedChild.growthRecords.length, Icon: TrendingUp, color: "diamond" as const, tab: "growth" as const },
        { label: "School", value: selectedChild.schoolReports.length, Icon: GraduationCap, color: "gold" as const, tab: "school" as const },
        { label: "Art", value: selectedChild.artworks.length, Icon: Palette, color: "grass" as const, tab: "art" as const },
        { label: "Stars", value: selectedChild.milestones.length + selectedChild.journalEntries.length, Icon: Star, color: "redstone" as const, tab: "milestones" as const },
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
            color={selectedChildId === child.id ? (child.favoriteColor as any || "grass") : "dirt"}
            onClick={() => {
              if (selectedChildId === child.id) {
                setEditingChild(child);
              } else {
                setSelectedChildId(child.id);
              }
            }}
            className={`flex-shrink-0 !p-3 ${
              selectedChildId === child.id ? "enchant-glow" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <AvatarDisplay avatar={child.avatar} size={32} />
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

      {/* Selected Child Card */}
      {selectedChild?.child && (
        <CartoonCard
          color="dirt"
          animated={false}
          className="relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 opacity-20">
            <AvatarDisplay avatar={selectedChild.child.avatar} size={96} />
          </div>
          <div className="relative">
            <div>
              <h2 className="text-3xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">
                {selectedChild.child.name}
              </h2>
              {selectedChild.child.nickname && (
                <p className="text-xl text-[oklch(0.8_0.02_90)]">
                  &quot;{selectedChild.child.nickname}&quot;
                </p>
              )}
            </div>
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

      {/* Reminders */}
      {selectedChildId && <RemindersSection childId={selectedChildId} />}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        {quickStats.map((stat) => (
          <CartoonCard
            key={stat.label}
            color={stat.color}
            onClick={() => onNavigate(stat.tab)}
            className="animate-bounce-in"
          >
            <div className="flex flex-col items-center text-center">
              <stat.Icon className="h-5 w-5 text-[oklch(0.9_0_0)]" />
              <p className="mt-1 text-2xl font-bold text-[oklch(0.98_0_0)]">
                {stat.value}
              </p>
              <p className="text-xs font-bold text-[oklch(0.8_0.02_90)] uppercase">{stat.label}</p>
            </div>
          </CartoonCard>
        ))}
      </div>

      {/* Timeline */}
      {timeline.length > 0 && (
        <div>
          <h3 className="mb-3 text-xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">
            Timeline
          </h3>
          <div className="space-y-3">
            {(showAllTimeline ? timeline : timeline.slice(0, 5)).map((item) => {
              const Icon = timelineIcons[item.type];
              return (
                <CartoonCard
                  key={`${item.type}-${item.id}`}
                  color={timelineColors[item.type]}
                  onClick={() => onNavigate(item.type)}
                  className="animate-slide-up"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)]"
                      style={{ imageRendering: "pixelated" }}
                    >
                      <Icon className="h-5 w-5 text-[oklch(0.98_0_0)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[oklch(0.98_0_0)] text-base uppercase truncate">
                        {item.title}
                      </p>
                      <p className="text-sm text-[oklch(0.8_0.02_90)]">
                        {format(new Date(item.date), "MMM d, yyyy")}
                        {item.subtitle ? ` — ${item.subtitle}` : ""}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[oklch(0.8_0.02_90)] flex-shrink-0" />
                  </div>
                </CartoonCard>
              );
            })}
            {timeline.length > 5 && (
              <CartoonButton
                color="stone"
                onClick={() => setShowAllTimeline(!showAllTimeline)}
                className="w-full"
              >
                <span className="flex items-center justify-center gap-2">
                  {showAllTimeline ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  {showAllTimeline ? "Show Less" : `Show More (${timeline.length - 5})`}
                </span>
              </CartoonButton>
            )}
          </div>
        </div>
      )}

      {showAddChild && <AddChildForm onClose={() => setShowAddChild(false)} />}
      {editingChild && <AddChildForm editChild={editingChild} onClose={() => setEditingChild(null)} />}
    </div>
  );
}
