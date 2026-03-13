"use client";

import { useState } from "react";
import { Plus, BookOpen, X, Pickaxe, Pencil } from "lucide-react";
import type { JournalEntry } from "@/lib/types";
import { CartoonCard, CartoonButton } from "../cartoon-card";
import { useData } from "@/lib/data-context";
import { format } from "date-fns";
import { Confetti } from "../floating-decorations";
import { useAchievement } from "../achievement-toast";
import { BlockBreakDelete } from "../block-break-delete";
import { ChestAnimation } from "../chest-animation";
import { FolderPicker, FolderTabs, useFolders } from "../folder-picker";
import { SearchSortBar, filterAndSort, SortMode } from "../search-sort-bar";
import { ConfirmDialog } from "../confirm-dialog";
import { SwipeableCard } from "../swipeable-card";

const moodEmojis: Record<string, string> = {
  happy: "🙂",
  sad: "😢",
  excited: "🤩",
  tired: "😴",
  silly: "🤪",
};

const moodLabels: Record<string, string> = {
  happy: "Happy",
  sad: "Sad",
  excited: "Excited",
  tired: "Tired",
  silly: "Silly",
};

const moodColors: Record<string, string> = {
  happy: "grass",
  sad: "diamond",
  excited: "gold",
  tired: "stone",
  silly: "redstone",
};

export function JournalTab() {
  const { selectedChildId, getChildData, deleteJournalEntry } = useData();
  const { showAchievement } = useAchievement();
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showChest, setShowChest] = useState(true);
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortMode>("newest");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const childData = selectedChildId ? getChildData(selectedChildId) : null;
  const dataFolders = [...new Set(childData?.journalEntries.map((j) => j.folder).filter(Boolean) as string[])];
  const { allFolders: folders, addFolder } = useFolders(`journal-${selectedChildId}`, dataFolders);

  const folderFiltered = activeFolder
    ? childData?.journalEntries.filter((j) => j.folder === activeFolder) || []
    : childData?.journalEntries || [];

  const entries = filterAndSort(folderFiltered, search, sort, (j) => [j.title, j.content || "", j.mood || ""]);

  if (!selectedChildId || !childData?.child) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-center">
        <p className="text-xl text-[oklch(0.7_0.02_90)] uppercase font-bold">
          Select a miner from home
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4 animate-slide-up">
      <ChestAnimation trigger={showChest} />
      <Confetti trigger={showConfetti} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center border-4 border-[oklch(0.4_0.12_280)] bg-[oklch(0.55_0.18_280)]"
            style={{ imageRendering: "pixelated" }}
          >
            <BookOpen className="h-6 w-6 text-[oklch(0.98_0_0)]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">Journal</h2>
            <p className="text-base text-[oklch(0.7_0.02_90)]">
              {childData.child.nickname || childData.child.name}&apos;s notes
            </p>
          </div>
        </div>
        <CartoonButton color="diamond" onClick={() => setShowForm(true)}>
          <Plus className="h-5 w-5" />
        </CartoonButton>
      </div>

      {/* Folder Tabs */}
      <FolderTabs folders={folders} activeFolder={activeFolder} onSelect={setActiveFolder} onCreateFolder={addFolder} />

      {/* Search & Sort */}
      <SearchSortBar
        search={search}
        onSearchChange={setSearch}
        sort={sort}
        onSortChange={setSort}
        placeholder="Search journal..."
      />

      {/* Entries List */}
      {entries.length === 0 ? (
        <CartoonCard color="diamond" animated={false}>
          <div className="flex flex-col items-center py-8 text-center">
            <BookOpen className="h-16 w-16 text-[oklch(0.4_0.1_280)]" />
            <p className="mt-4 text-xl font-bold text-[oklch(0.98_0_0)] uppercase">
              No Entries Yet
            </p>
            <p className="mt-1 text-base text-[oklch(0.85_0.02_90)]">
              Start writing!
            </p>
          </div>
        </CartoonCard>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <SwipeableCard
              key={entry.id}
              onEdit={() => setEditingEntry(entry)}
              onDelete={() => setDeleteTarget(entry.id)}
            >
              <CartoonCard
                color={(moodColors[entry.mood || "happy"] || "dirt") as any}
                className="animate-slide-up"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {entry.mood && (
                        <span className="text-2xl" title={moodLabels[entry.mood]}>
                          {moodEmojis[entry.mood]}
                        </span>
                      )}
                      <h3 className="text-xl font-bold text-[oklch(0.98_0_0)] uppercase">
                        {entry.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-base text-[oklch(0.8_0.02_90)]">
                      {format(new Date(entry.date), "MMMM d, yyyy")}
                    </p>
                    {entry.content && (
                      <p className="mt-2 text-base text-[oklch(0.9_0_0)] line-clamp-3">
                        {entry.content}
                      </p>
                    )}
                  </div>
                  <div className="hidden sm:flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setEditingEntry(entry)}
                      className="border-4 border-[oklch(0.5_0.1_200)] bg-[oklch(0.7_0.15_200)] p-2 hover:bg-[oklch(0.75_0.15_200)] transition-colors"
                      style={{ imageRendering: "pixelated" }}
                    >
                      <Pencil className="h-4 w-4 text-[oklch(0.98_0_0)]" />
                    </button>
                    <BlockBreakDelete onDelete={() => setDeleteTarget(entry.id)} />
                  </div>
                </div>
              </CartoonCard>
            </SwipeableCard>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onConfirm={() => {
          if (deleteTarget) deleteJournalEntry(deleteTarget);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {showForm && (
        <JournalFormModal
          childId={selectedChildId}
          existingFolders={folders}
          onCreateFolder={addFolder}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
            showAchievement("Entry Written!", "A new page in the journal");
          }}
        />
      )}

      {editingEntry && (
        <JournalFormModal
          childId={selectedChildId}
          editEntry={editingEntry}
          existingFolders={folders}
          onCreateFolder={addFolder}
          onClose={() => setEditingEntry(null)}
          onSuccess={() => {
            showAchievement("Entry Updated!", "Journal entry modified");
          }}
        />
      )}
    </div>
  );
}

function JournalFormModal({
  childId,
  editEntry,
  existingFolders,
  onCreateFolder,
  onClose,
  onSuccess,
}: {
  childId: string;
  editEntry?: JournalEntry;
  existingFolders: string[];
  onCreateFolder?: (name: string) => void;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { addJournalEntry, updateJournalEntry } = useData();
  const isEdit = !!editEntry;
  const [date, setDate] = useState(editEntry?.date || format(new Date(), "yyyy-MM-dd"));
  const [title, setTitle] = useState(editEntry?.title || "");
  const [content, setContent] = useState(editEntry?.content || "");
  const [mood, setMood] = useState<JournalEntry["mood"]>(editEntry?.mood || "happy");
  const [folder, setFolder] = useState(editEntry?.folder || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const data = {
      date,
      title,
      content: content || undefined,
      mood: mood || undefined,
      folder: folder || undefined,
    };

    if (isEdit) {
      updateJournalEntry(editEntry.id, data);
    } else {
      addJournalEntry({ childId, ...data });
    }

    onSuccess();
    onClose();
  };

  const moods = Object.entries(moodEmojis) as [JournalEntry["mood"] & string, string][];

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
            <BookOpen className="h-6 w-6 text-[oklch(0.55_0.18_280)]" />
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase">{isEdit ? "Edit Entry" : "New Entry"}</h2>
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
              placeholder="Today's adventure..."
              required
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_280)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] focus:border-[oklch(0.55_0.18_280)] focus:outline-none"
            />
          </div>

          {/* Mood Picker */}
          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Mood</label>
            <div className="flex gap-2">
              {moods.map(([key, emoji]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMood(key as JournalEntry["mood"])}
                  className={`flex flex-col items-center border-4 px-3 py-2 text-sm font-bold uppercase transition-all ${
                    mood === key
                      ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_280)] text-[oklch(0.98_0_0)] -translate-y-1"
                      : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
                  }`}
                  style={{ imageRendering: "pixelated" }}
                >
                  <span className="text-2xl">{emoji}</span>
                  <span className="text-xs mt-1">{moodLabels[key]}</span>
                </button>
              ))}
            </div>
          </div>

          <FolderPicker value={folder} onChange={setFolder} existingFolders={existingFolders} onCreateFolder={onCreateFolder} />

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Notes</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your thoughts..."
              rows={4}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_280)] focus:outline-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <CartoonButton type="button" color="stone" onClick={onClose} className="flex-1">
              Cancel
            </CartoonButton>
            <CartoonButton type="submit" color="diamond" className="flex-1">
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
