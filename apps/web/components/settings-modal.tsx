"use client";

import { useState, useMemo } from "react";
import {
  X, Bell, Clock, Palette, Check, AlertTriangle, Plus,
  TrendingUp, GraduationCap, Star, BookOpen, Pickaxe, FileDown, Volume2, VolumeOff, User, Lock, Trash2,
} from "lucide-react";
import { CartoonCard, CartoonButton } from "./cartoon-card";
import { useData } from "@/lib/data-context";
import { useBiome } from "./biome-theme";
import { BlockBreakDelete } from "./block-break-delete";
import { ConfirmDialog } from "./confirm-dialog";
import { format, isPast, isToday, addDays } from "date-fns";
import { playBlockPlace, isMuted, setMuted } from "@/lib/sounds";
import { useAuth } from "@/lib/auth-context";
import { authApi } from "@/lib/api";
import { AvatarDisplay } from "./avatar-picker";
import { PdfReportLayout } from "./pdf-report-layout";
import type { Reminder } from "@/lib/types";

const categoryIcons: Record<string, string> = {
  vaccination: "💉",
  school_event: "🏫",
  birthday: "🎂",
  doctor: "🩺",
  other: "📌",
};

const categoryLabels: Record<string, string> = {
  vaccination: "Vaccination",
  school_event: "School Event",
  birthday: "Birthday",
  doctor: "Doctor",
  other: "Other",
};

type SettingsPage = "biome" | "reminders" | "timeline" | "export" | "account";

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState<SettingsPage>("biome");

  const pages: { id: SettingsPage; label: string; icon: React.ReactNode }[] = [
    { id: "biome", label: "Biome", icon: <Palette className="h-4 w-4" /> },
    { id: "reminders", label: "Reminders", icon: <Bell className="h-4 w-4" /> },
    { id: "timeline", label: "Timeline", icon: <Clock className="h-4 w-4" /> },
    { id: "export", label: "Export", icon: <FileDown className="h-4 w-4" /> },
    { id: "account", label: "Account", icon: <User className="h-4 w-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[oklch(0.1_0_0)]/70 p-4 pb-24 overflow-y-auto">
      <div
        className="w-full max-w-md animate-bounce-in border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-5 my-4"
        style={{
          imageRendering: "pixelated",
          boxShadow:
            "inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)",
        }}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">
            Settings
          </h2>
          <button
            onClick={onClose}
            className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.55_0.22_25)] p-2 hover:bg-[oklch(0.6_0.22_25)]"
          >
            <X className="h-5 w-5 text-[oklch(0.98_0_0)]" />
          </button>
        </div>

        {/* Page Navigation */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {pages.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                playBlockPlace();
                setPage(p.id);
              }}
              className={`flex items-center gap-1.5 border-4 px-2.5 py-2 text-xs font-bold uppercase transition-all flex-shrink-0 justify-center whitespace-nowrap ${
                page === p.id
                  ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)] -translate-y-1"
                  : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)] hover:bg-[oklch(0.5_0.06_55)]"
              }`}
              style={{ imageRendering: "pixelated" }}
            >
              {p.icon}
              {p.label}
            </button>
          ))}
        </div>

        {/* Page Content */}
        <div className="max-h-[65vh] overflow-y-auto pr-1 pb-2">
          {page === "biome" && <BiomePage />}
          {page === "reminders" && <RemindersPage />}
          {page === "timeline" && <TimelinePage />}
          {page === "export" && <ExportPage />}
          {page === "account" && <AccountPage onClose={onClose} />}
        </div>
      </div>
    </div>
  );
}

/* ── Biome Page ── */
function BiomePage() {
  const { biome, setBiome } = useBiome();
  const [muted, setMutedState] = useState(isMuted());

  const biomes = [
    { id: "forest" as const, name: "Forest", emoji: "🌲" },
    { id: "desert" as const, name: "Desert", emoji: "🏜️" },
    { id: "ocean" as const, name: "Ocean", emoji: "🌊" },
    { id: "nether" as const, name: "Nether", emoji: "🔥" },
  ];

  const toggleMute = () => {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
    if (!next) playBlockPlace(); // play a sound when unmuting as feedback
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-bold text-[oklch(0.7_0.02_90)] uppercase tracking-wide">
          Choose your world
        </p>
        {biomes.map((b) => (
          <button
            key={b.id}
            onClick={() => {
              playBlockPlace();
              setBiome(b.id);
            }}
            className={`flex w-full items-center gap-3 border-4 px-4 py-3 text-lg font-bold uppercase transition-all ${
              biome.id === b.id
                ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)] -translate-y-0.5"
                : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.85_0_0)] hover:bg-[oklch(0.5_0.06_55)]"
            }`}
            style={{ imageRendering: "pixelated" }}
          >
            <span className="text-2xl">{b.emoji}</span>
            <span>{b.name}</span>
            {biome.id === b.id && <Check className="ml-auto h-5 w-5" />}
          </button>
        ))}
      </div>

      {/* Sound Toggle */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[oklch(0.7_0.02_90)] uppercase tracking-wide">
          Sound
        </p>
        <button
          onClick={toggleMute}
          className={`flex w-full items-center gap-3 border-4 px-4 py-3 text-lg font-bold uppercase transition-all ${
            !muted
              ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)]"
              : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.85_0_0)] hover:bg-[oklch(0.5_0.06_55)]"
          }`}
          style={{ imageRendering: "pixelated" }}
        >
          {muted ? <VolumeOff className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
          <span>{muted ? "Sound Off" : "Sound On"}</span>
          {!muted && <Check className="ml-auto h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}

/* ── Reminders Page ── */
type ReminderFilter = "all" | "upcoming" | "overdue" | "completed";

function RemindersPage() {
  const { selectedChildId, getChildData, updateReminder, deleteReminder } = useData();
  const [filter, setFilter] = useState<ReminderFilter>("all");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const childData = selectedChildId ? getChildData(selectedChildId) : null;
  const allReminders = childData?.reminders || [];

  const filters: { id: ReminderFilter; label: string; count: number }[] = useMemo(() => {
    const upcoming = allReminders.filter(
      (r) => !r.completed && (!isPast(new Date(r.dueDate)) || isToday(new Date(r.dueDate)))
    );
    const overdue = allReminders.filter(
      (r) => !r.completed && isPast(new Date(r.dueDate)) && !isToday(new Date(r.dueDate))
    );
    const completed = allReminders.filter((r) => r.completed);
    return [
      { id: "all" as const, label: "All", count: allReminders.length },
      { id: "upcoming" as const, label: "Upcoming", count: upcoming.length },
      { id: "overdue" as const, label: "Overdue", count: overdue.length },
      { id: "completed" as const, label: "Done", count: completed.length },
    ];
  }, [allReminders]);

  const filtered = useMemo(() => {
    switch (filter) {
      case "upcoming":
        return allReminders.filter(
          (r) => !r.completed && (!isPast(new Date(r.dueDate)) || isToday(new Date(r.dueDate)))
        );
      case "overdue":
        return allReminders.filter(
          (r) => !r.completed && isPast(new Date(r.dueDate)) && !isToday(new Date(r.dueDate))
        );
      case "completed":
        return allReminders.filter((r) => r.completed);
      default:
        return allReminders;
    }
  }, [allReminders, filter]);

  if (!selectedChildId) {
    return (
      <p className="text-center text-[oklch(0.7_0.02_90)] text-lg uppercase py-8">
        Select a child from Home first
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {/* Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`flex items-center gap-1 border-3 px-2.5 py-1.5 text-xs font-bold uppercase whitespace-nowrap transition-all ${
              filter === f.id
                ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)]"
                : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
            }`}
          >
            {f.label}
            <span className="border-2 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-1.5 text-[10px]">
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Add Button */}
      <div className="flex justify-end">
        <CartoonButton color="gold" onClick={() => setShowForm(true)} className="!px-3 !py-1.5">
          <span className="flex items-center gap-1 text-sm">
            <Plus className="h-3.5 w-3.5" />
            Add
          </span>
        </CartoonButton>
      </div>

      {/* Reminder List */}
      {filtered.length === 0 ? (
        <CartoonCard color="dirt" animated={false}>
          <p className="text-center text-[oklch(0.8_0.02_90)] text-base uppercase">
            {filter === "all" ? "No reminders yet" : `No ${filter} reminders`}
          </p>
        </CartoonCard>
      ) : (
        <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
          {filtered
            .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
            .map((r) => {
              const isOverdue =
                !r.completed && isPast(new Date(r.dueDate)) && !isToday(new Date(r.dueDate));
              const color = r.completed ? "stone" : isOverdue ? "redstone" : "gold";
              return (
                <CartoonCard key={r.id} color={color} className="animate-slide-up">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-lg flex-shrink-0">
                        {categoryIcons[r.category || "other"]}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {isOverdue && (
                            <AlertTriangle className="h-3.5 w-3.5 text-[oklch(0.98_0.2_85)] flex-shrink-0" />
                          )}
                          <span
                            className={`font-bold text-[oklch(0.98_0_0)] uppercase text-sm truncate ${
                              r.completed ? "line-through opacity-60" : ""
                            }`}
                          >
                            {r.title}
                          </span>
                        </div>
                        <p className="text-xs text-[oklch(0.85_0.02_90)]">
                          {isOverdue
                            ? `Overdue: ${format(new Date(r.dueDate), "MMM d, yyyy")}`
                            : isToday(new Date(r.dueDate))
                            ? "Today"
                            : format(new Date(r.dueDate), "MMM d, yyyy")}
                        </p>
                        {r.description && (
                          <p className="text-xs text-[oklch(0.7_0.02_90)] truncate">
                            {r.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {!r.completed && (
                        <button
                          onClick={() => updateReminder(r.id, { completed: true })}
                          className="border-4 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] p-1 hover:bg-[oklch(0.6_0.18_140)]"
                          style={{ imageRendering: "pixelated" }}
                          title="Complete"
                        >
                          <Check className="h-3.5 w-3.5 text-[oklch(0.98_0_0)]" />
                        </button>
                      )}
                      {r.completed && (
                        <button
                          onClick={() => updateReminder(r.id, { completed: false })}
                          className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.5_0.02_250)] p-1 hover:bg-[oklch(0.55_0.02_250)]"
                          style={{ imageRendering: "pixelated" }}
                          title="Undo"
                        >
                          <Clock className="h-3.5 w-3.5 text-[oklch(0.98_0_0)]" />
                        </button>
                      )}
                      <BlockBreakDelete size="sm" onDelete={() => setDeleteTarget(r.id)} />
                    </div>
                  </div>
                </CartoonCard>
              );
            })}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onConfirm={() => {
          if (deleteTarget) deleteReminder(deleteTarget);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {showForm && selectedChildId && (
        <ReminderFormInline childId={selectedChildId} onClose={() => setShowForm(false)} />
      )}
    </div>
  );
}

/* ── Reminder Form (inline modal) ── */
function ReminderFormInline({
  childId,
  onClose,
}: {
  childId: string;
  onClose: () => void;
}) {
  const { addReminder } = useData();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(format(addDays(new Date(), 7), "yyyy-MM-dd"));
  const [category, setCategory] = useState<Reminder["category"]>("other");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    addReminder({ childId, title, description: description || undefined, dueDate, category, completed: false });
    onClose();
  };

  const categories = Object.entries(categoryLabels) as [NonNullable<Reminder["category"]>, string][];

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-[oklch(0.1_0_0)]/70 p-4 pb-24 overflow-y-auto">
      <div
        className="w-full max-w-md animate-bounce-in border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-5 my-4"
        style={{
          imageRendering: "pixelated",
          boxShadow:
            "inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)",
        }}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[oklch(0.7_0.2_85)]" />
            <h2 className="text-xl font-bold text-[oklch(0.98_0_0)] uppercase">Add Reminder</h2>
          </div>
          <button
            onClick={onClose}
            className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.55_0.22_25)] p-2 hover:bg-[oklch(0.6_0.22_25)]"
          >
            <X className="h-4 w-4 text-[oklch(0.98_0_0)]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-bold text-[oklch(0.98_0_0)] uppercase">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Vaccination, school event..."
              required
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-[oklch(0.98_0_0)] uppercase">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-[oklch(0.98_0_0)] uppercase">Category</label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`flex items-center gap-1 border-3 px-2 py-1.5 text-xs font-bold uppercase transition-all ${
                    category === key
                      ? "border-[oklch(0.98_0_0)] bg-[oklch(0.7_0.2_85)] text-[oklch(0.98_0_0)]"
                      : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
                  }`}
                >
                  <span>{categoryIcons[key]}</span>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-[oklch(0.98_0_0)] uppercase">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Details..."
              rows={2}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>
          <div className="flex gap-3 pt-1">
            <CartoonButton type="button" color="stone" onClick={onClose} className="flex-1">
              Cancel
            </CartoonButton>
            <CartoonButton type="submit" color="gold" className="flex-1">
              <span className="flex items-center justify-center gap-2">
                <Pickaxe className="h-4 w-4" />
                Save
              </span>
            </CartoonButton>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Timeline Page ── */
type TimelineFilter = "all" | "growth" | "school" | "art" | "milestones" | "journal";

const timelineTypeIcons = {
  growth: TrendingUp,
  school: GraduationCap,
  art: Palette,
  milestones: Star,
  journal: BookOpen,
};

const timelineTypeColors = {
  growth: "diamond" as const,
  school: "gold" as const,
  art: "grass" as const,
  milestones: "redstone" as const,
  journal: "stone" as const,
};

function TimelinePage() {
  const { selectedChildId, getChildData } = useData();
  const [filter, setFilter] = useState<TimelineFilter>("all");

  const childData = selectedChildId ? getChildData(selectedChildId) : null;

  type TimelineItem = {
    id: string;
    type: "growth" | "school" | "art" | "milestones" | "journal";
    date: string;
    title: string;
    subtitle?: string;
  };

  const allItems = useMemo<TimelineItem[]>(() => {
    if (!childData) return [];
    const items: TimelineItem[] = [];

    childData.growthRecords.forEach((r) =>
      items.push({ id: r.id, type: "growth", date: r.date, title: `${r.height}cm / ${r.weight}kg`, subtitle: r.notes })
    );
    childData.schoolReports.forEach((r) =>
      items.push({ id: r.id, type: "school", date: r.date, title: r.title, subtitle: r.grade ? `Grade: ${r.grade}` : r.subject })
    );
    childData.artworks.forEach((a) =>
      items.push({ id: a.id, type: "art", date: a.date, title: a.title, subtitle: a.category })
    );
    childData.milestones.forEach((m) =>
      items.push({ id: m.id, type: "milestones", date: m.date, title: m.title, subtitle: m.description })
    );
    childData.journalEntries.forEach((j) =>
      items.push({ id: j.id, type: "journal", date: j.date, title: j.title, subtitle: j.mood })
    );

    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [childData]);

  const filterOptions: { id: TimelineFilter; label: string }[] = useMemo(() => {
    const counts: Record<string, number> = {};
    allItems.forEach((item) => {
      counts[item.type] = (counts[item.type] || 0) + 1;
    });
    return [
      { id: "all" as const, label: `All (${allItems.length})` },
      { id: "growth" as const, label: `Growth (${counts["growth"] || 0})` },
      { id: "school" as const, label: `School (${counts["school"] || 0})` },
      { id: "art" as const, label: `Art (${counts["art"] || 0})` },
      { id: "milestones" as const, label: `Stars (${counts["milestones"] || 0})` },
      { id: "journal" as const, label: `Journal (${counts["journal"] || 0})` },
    ];
  }, [allItems]);

  const filtered = filter === "all" ? allItems : allItems.filter((i) => i.type === filter);

  if (!selectedChildId) {
    return (
      <p className="text-center text-[oklch(0.7_0.02_90)] text-lg uppercase py-8">
        Select a child from Home first
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {/* Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {filterOptions.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`border-3 px-2.5 py-1.5 text-xs font-bold uppercase whitespace-nowrap transition-all ${
              filter === f.id
                ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)]"
                : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Timeline List */}
      {filtered.length === 0 ? (
        <CartoonCard color="dirt" animated={false}>
          <p className="text-center text-[oklch(0.8_0.02_90)] text-base uppercase">
            No entries yet
          </p>
        </CartoonCard>
      ) : (
        <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const Icon = timelineTypeIcons[item.type];
            const color = timelineTypeColors[item.type];
            return (
              <CartoonCard key={`${item.type}-${item.id}`} color={color} className="animate-slide-up">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-8 w-8 items-center justify-center border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] flex-shrink-0"
                    style={{ imageRendering: "pixelated" }}
                  >
                    <Icon className="h-4 w-4 text-[oklch(0.98_0_0)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[oklch(0.98_0_0)] text-sm uppercase truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[oklch(0.8_0.02_90)]">
                      {format(new Date(item.date), "MMM d, yyyy")}
                      {item.subtitle ? ` — ${item.subtitle}` : ""}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-[oklch(0.7_0.02_90)] uppercase flex-shrink-0">
                    {item.type === "milestones" ? "star" : item.type}
                  </span>
                </div>
              </CartoonCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Export Page ── */
function ExportPage() {
  const { data, getChildData } = useData();
  const [selectedId, setSelectedId] = useState<string | null>(
    data.children.length > 0 ? data.children[0].id : null
  );
  const [showPrint, setShowPrint] = useState(false);

  const childData = selectedId ? getChildData(selectedId) : null;

  const handleExport = () => {
    if (!childData?.child) return;
    setShowPrint(true);
    setTimeout(() => {
      window.print();
      setTimeout(() => setShowPrint(false), 500);
    }, 200);
  };

  if (data.children.length === 0) {
    return (
      <p className="text-center text-[oklch(0.7_0.02_90)] text-lg uppercase py-8">
        No children added yet
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-[oklch(0.7_0.02_90)] uppercase tracking-wide">
        Select child to export
      </p>

      {/* Child Picker */}
      <div className="space-y-2">
        {data.children.map((child) => (
          <button
            key={child.id}
            onClick={() => {
              playBlockPlace();
              setSelectedId(child.id);
            }}
            className={`flex w-full items-center gap-3 border-4 px-4 py-3 text-lg font-bold uppercase transition-all ${
              selectedId === child.id
                ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)] -translate-y-0.5"
                : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.85_0_0)] hover:bg-[oklch(0.5_0.06_55)]"
            }`}
            style={{ imageRendering: "pixelated" }}
          >
            <AvatarDisplay avatar={child.avatar} size={32} />
            <span>{child.nickname || child.name}</span>
            {selectedId === child.id && <Check className="ml-auto h-5 w-5" />}
          </button>
        ))}
      </div>

      {/* Summary */}
      {childData?.child && (
        <CartoonCard color="dirt" animated={false}>
          <div className="space-y-1 text-sm">
            <p className="font-bold text-[oklch(0.98_0_0)] uppercase">
              {childData.child.name} — Report Preview
            </p>
            <div className="flex flex-wrap gap-3 text-[oklch(0.8_0.02_90)]">
              <span>{childData.growthRecords.length} growth</span>
              <span>{childData.schoolReports.length} school</span>
              <span>{childData.artworks.length} art</span>
              <span>{childData.milestones.length} stars</span>
              <span>{childData.journalEntries.length} journal</span>
            </div>
          </div>
        </CartoonCard>
      )}

      {/* Export Button */}
      <CartoonButton
        color="diamond"
        onClick={handleExport}
        className="w-full"
      >
        <span className="flex items-center justify-center gap-2">
          <FileDown className="h-5 w-5" />
          Export PDF
        </span>
      </CartoonButton>

      {showPrint && childData?.child && (
        <PdfReportLayout
          child={childData.child}
          growthRecords={childData.growthRecords}
          schoolReports={childData.schoolReports}
          artworks={childData.artworks}
          milestones={childData.milestones}
        />
      )}
    </div>
  );
}

/* ── Account Page ── */
function AccountPage({ onClose }: { onClose: () => void }) {
  const { user, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    if (newPassword.length < 4) {
      setPasswordMsg({ type: "err", text: "Password must be at least 4 characters" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: "err", text: "Passwords do not match" });
      return;
    }
    if (!user) return;
    try {
      await authApi.changePassword(user.id, { currentPassword, newPassword });
      setPasswordMsg({ type: "ok", text: "Password changed!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPasswordMsg({ type: "err", text: "Current password is incorrect" });
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    setDeleteMsg(null);
    try {
      await authApi.deleteAccount(user.id, deletePassword);
      logout();
      onClose();
    } catch {
      setDeleteMsg("Password is incorrect");
      setShowDeleteConfirm(false);
    }
  };

  if (!user) {
    return (
      <p className="text-center text-[oklch(0.7_0.02_90)] text-lg uppercase py-8">
        Not logged in
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {/* User Info */}
      <CartoonCard color="dirt" animated={false}>
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.5_0.02_250)]"
            style={{ imageRendering: "pixelated" }}
          >
            <User className="h-5 w-5 text-[oklch(0.98_0_0)]" />
          </div>
          <div>
            <p className="font-bold text-[oklch(0.98_0_0)] uppercase">{user.name}</p>
            <p className="text-sm text-[oklch(0.8_0.02_90)]">{user.email}</p>
          </div>
        </div>
      </CartoonCard>

      {/* Change Password */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[oklch(0.7_0.02_90)] uppercase tracking-wide flex items-center gap-2">
          <Lock className="h-4 w-4" />
          Change Password
        </p>
        <form onSubmit={handleChangePassword} className="space-y-2">
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            required
            className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password"
            required
            className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            required
            className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
          />
          {passwordMsg && (
            <p className={`text-sm font-bold uppercase ${passwordMsg.type === "ok" ? "text-[oklch(0.7_0.2_140)]" : "text-[oklch(0.7_0.22_25)]"}`}>
              {passwordMsg.text}
            </p>
          )}
          <CartoonButton type="submit" color="diamond" className="w-full">
            <span className="flex items-center justify-center gap-2">
              <Lock className="h-4 w-4" />
              Update Password
            </span>
          </CartoonButton>
        </form>
      </div>

      {/* Delete Account */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[oklch(0.7_0.02_90)] uppercase tracking-wide flex items-center gap-2">
          <Trash2 className="h-4 w-4" />
          Danger Zone
        </p>
        <CartoonCard color="redstone" animated={false}>
          <div className="space-y-3">
            <p className="text-sm text-[oklch(0.98_0_0)]">
              Permanently delete your account and all data. This cannot be undone.
            </p>
            {!showDeleteConfirm ? (
              <CartoonButton
                color="redstone"
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full"
              >
                <span className="flex items-center justify-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  Delete Account
                </span>
              </CartoonButton>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-bold text-[oklch(0.98_0.2_85)] uppercase">
                  Enter your password to confirm
                </p>
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.22_25)] focus:outline-none"
                />
                {deleteMsg && (
                  <p className="text-sm font-bold text-[oklch(0.98_0.2_85)] uppercase">
                    {deleteMsg}
                  </p>
                )}
                <div className="flex gap-2">
                  <CartoonButton
                    color="stone"
                    onClick={() => { setShowDeleteConfirm(false); setDeletePassword(""); setDeleteMsg(null); }}
                    className="flex-1"
                  >
                    Cancel
                  </CartoonButton>
                  <CartoonButton
                    color="redstone"
                    onClick={handleDeleteAccount}
                    className="flex-1"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <Trash2 className="h-4 w-4" />
                      Confirm Delete
                    </span>
                  </CartoonButton>
                </div>
              </div>
            )}
          </div>
        </CartoonCard>
      </div>
    </div>
  );
}
