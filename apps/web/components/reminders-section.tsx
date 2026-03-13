"use client";

import { useState } from "react";
import { Bell, Plus, X, Check, AlertTriangle, Pickaxe } from "lucide-react";
import { CartoonCard, CartoonButton } from "./cartoon-card";
import { useData } from "@/lib/data-context";
import { format, isPast, isToday, addDays } from "date-fns";
import { BlockBreakDelete } from "./block-break-delete";
import { ConfirmDialog } from "./confirm-dialog";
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

export function RemindersSection({ childId }: { childId: string }) {
  const { getChildData, updateReminder, deleteReminder } = useData();
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const childData = getChildData(childId);

  const upcoming = childData.reminders
    .filter((r) => !r.completed)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const overdue = upcoming.filter((r) => isPast(new Date(r.dueDate)) && !isToday(new Date(r.dueDate)));
  const soon = upcoming.filter((r) => !isPast(new Date(r.dueDate)) || isToday(new Date(r.dueDate)));

  if (upcoming.length === 0 && !showForm) {
    return (
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Reminders
          </h3>
          <CartoonButton color="stone" onClick={() => setShowForm(true)} className="!px-2 !py-1">
            <Plus className="h-4 w-4" />
          </CartoonButton>
        </div>
        <CartoonCard color="dirt" animated={false}>
          <p className="text-center text-[oklch(0.8_0.02_90)] text-base uppercase">
            No upcoming reminders
          </p>
        </CartoonCard>
        {showForm && (
          <ReminderFormModal
            childId={childId}
            onClose={() => setShowForm(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Reminders
          {upcoming.length > 0 && (
            <span className="border-2 border-[oklch(0.3_0.04_55)] bg-[oklch(0.55_0.22_25)] px-2 py-0.5 text-sm">
              {upcoming.length}
            </span>
          )}
        </h3>
        <CartoonButton color="stone" onClick={() => setShowForm(true)} className="!px-2 !py-1">
          <Plus className="h-4 w-4" />
        </CartoonButton>
      </div>

      <div className="space-y-2">
        {/* Overdue */}
        {overdue.map((r) => (
          <CartoonCard key={r.id} color="redstone" className="animate-slide-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1">
                <span className="text-lg">{categoryIcons[r.category || "other"]}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-[oklch(0.98_0.2_85)]" />
                    <span className="font-bold text-[oklch(0.98_0_0)] uppercase text-base">
                      {r.title}
                    </span>
                  </div>
                  <p className="text-sm text-[oklch(0.85_0.02_90)]">
                    Overdue: {format(new Date(r.dueDate), "MMM d, yyyy")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateReminder(r.id, { completed: true })}
                  className="border-4 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] p-1.5 hover:bg-[oklch(0.6_0.18_140)]"
                  style={{ imageRendering: "pixelated" }}
                  title="Complete"
                >
                  <Check className="h-4 w-4 text-[oklch(0.98_0_0)]" />
                </button>
                <BlockBreakDelete size="sm" onDelete={() => setDeleteTarget(r.id)} />
              </div>
            </div>
          </CartoonCard>
        ))}

        {/* Upcoming */}
        {soon.map((r) => (
          <CartoonCard key={r.id} color="gold" className="animate-slide-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1">
                <span className="text-lg">{categoryIcons[r.category || "other"]}</span>
                <div className="flex-1">
                  <span className="font-bold text-[oklch(0.98_0_0)] uppercase text-base">
                    {r.title}
                  </span>
                  <p className="text-sm text-[oklch(0.85_0.02_90)]">
                    {isToday(new Date(r.dueDate)) ? "Today" : format(new Date(r.dueDate), "MMM d, yyyy")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateReminder(r.id, { completed: true })}
                  className="border-4 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] p-1.5 hover:bg-[oklch(0.6_0.18_140)]"
                  style={{ imageRendering: "pixelated" }}
                  title="Complete"
                >
                  <Check className="h-4 w-4 text-[oklch(0.98_0_0)]" />
                </button>
                <BlockBreakDelete size="sm" onDelete={() => setDeleteTarget(r.id)} />
              </div>
            </div>
          </CartoonCard>
        ))}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onConfirm={() => {
          if (deleteTarget) deleteReminder(deleteTarget);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {showForm && (
        <ReminderFormModal
          childId={childId}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}

function ReminderFormModal({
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

    addReminder({
      childId,
      title,
      description: description || undefined,
      dueDate,
      category,
      completed: false,
    });
    onClose();
  };

  const categories = Object.entries(categoryLabels) as [NonNullable<Reminder["category"]>, string][];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[oklch(0.1_0_0)]/70 p-4 pb-24 overflow-y-auto">
      <div
        className="w-full max-w-md animate-bounce-in border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-6 my-4"
        style={{
          imageRendering: "pixelated",
          boxShadow: "inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)",
        }}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-6 w-6 text-[oklch(0.7_0.2_85)]" />
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase">Add Reminder</h2>
          </div>
          <button
            onClick={onClose}
            className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.55_0.22_25)] p-2 hover:bg-[oklch(0.6_0.22_25)]"
          >
            <X className="h-5 w-5 text-[oklch(0.98_0_0)]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Vaccination, school event..."
              required
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Category</label>
            <div className="flex flex-wrap gap-2">
              {categories.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`flex items-center gap-1 border-4 px-3 py-2 text-sm font-bold uppercase transition-all ${
                    category === key
                      ? "border-[oklch(0.98_0_0)] bg-[oklch(0.7_0.2_85)] text-[oklch(0.98_0_0)] -translate-y-1"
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
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Details..."
              rows={2}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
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

// Bell badge for header
export function ReminderBadge({ childId, onClick }: { childId: string; onClick: () => void }) {
  const { getChildData } = useData();
  const childData = getChildData(childId);
  const count = childData.reminders.filter((r) => !r.completed).length;

  if (count === 0) return null;

  return (
    <button onClick={onClick} className="relative" title="Reminders">
      <Bell className="h-5 w-5 text-[oklch(0.98_0_0)]" />
      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center border-2 border-[oklch(0.3_0.04_55)] bg-[oklch(0.55_0.22_25)] text-[10px] font-bold text-[oklch(0.98_0_0)]">
        {count}
      </span>
    </button>
  );
}
