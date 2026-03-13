"use client";

import { useState, useMemo } from "react";
import { Plus, Star, Trophy, Heart, Baby, Zap, Pickaxe, X, Pencil, Check, List, Clock, BookOpen } from "lucide-react";
import { CartoonCard, CartoonButton } from "../cartoon-card";
import { JournalTab } from "./journal-tab";
import { useData } from "@/lib/data-context";
import { format, differenceInYears } from "date-fns";
import { Confetti, StarBurst } from "../floating-decorations";
import { useAchievement } from "../achievement-toast";
import { playXpOrb } from "@/lib/sounds";
import { BlockBreakDelete } from "../block-break-delete";
import { ChestAnimation } from "../chest-animation";
import { FolderPicker, FolderTabs, useFolders } from "../folder-picker";
import { SearchSortBar, filterAndSort, SortMode } from "../search-sort-bar";
import { SwipeableCard } from "../swipeable-card";
import { ConfirmDialog } from "../confirm-dialog";
import { ShareMilestoneButton } from "../share-button";
import { milestoneChecklist, ageRanges, ageRangeLabels, categoryLabels as checklistCategoryLabels } from "@/lib/milestone-checklist-data";
import type { Milestone } from "@/lib/types";

const categoryIcons = {
  first: Baby,
  achievement: Trophy,
  memory: Heart,
  skill: Zap,
};

const categoryColors = {
  first: "grass" as const,
  achievement: "gold" as const,
  memory: "diamond" as const,
  skill: "redstone" as const,
};

const categoryLabels = {
  first: "First Time",
  achievement: "Achievement",
  memory: "Memory",
  skill: "New Skill",
};

type SectionMode = "stars" | "journal";
type ViewMode = "timeline" | "checklist";

export function MilestonesTab() {
  const [section, setSection] = useState<SectionMode>("stars");

  return (
    <div className="space-y-4 pb-4 animate-slide-up">
      {/* Section Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setSection("stars")}
          className={`flex items-center gap-2 border-4 px-4 py-2.5 text-base font-bold uppercase transition-all flex-1 justify-center ${
            section === "stars"
              ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.22_25)] text-[oklch(0.98_0_0)] -translate-y-1"
              : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)] hover:bg-[oklch(0.5_0.06_55)]"
          }`}
          style={{ imageRendering: "pixelated" }}
        >
          <Star className="h-5 w-5" />
          Stars
        </button>
        <button
          onClick={() => setSection("journal")}
          className={`flex items-center gap-2 border-4 px-4 py-2.5 text-base font-bold uppercase transition-all flex-1 justify-center ${
            section === "journal"
              ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_280)] text-[oklch(0.98_0_0)] -translate-y-1"
              : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)] hover:bg-[oklch(0.5_0.06_55)]"
          }`}
          style={{ imageRendering: "pixelated" }}
        >
          <BookOpen className="h-5 w-5" />
          Journal
        </button>
      </div>

      {section === "stars" ? <StarsContent /> : <JournalTab />}
    </div>
  );
}

function StarsContent() {
  const { selectedChildId, getChildData, deleteMilestone, addMilestone } = useData();
  const { showAchievement } = useAchievement();
  const [showForm, setShowForm] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [celebratingId, setCelebratingId] = useState<string | null>(null);
  const [showChest, setShowChest] = useState(true);
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortMode>("newest");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("timeline");
  const [selectedAgeRange, setSelectedAgeRange] = useState<string>("0-1");

  const childData = selectedChildId ? getChildData(selectedChildId) : null;
  const dataFolders = [...new Set(childData?.milestones.map((m) => m.folder).filter(Boolean) as string[])];
  const { allFolders: folders, addFolder } = useFolders(`stars-${selectedChildId}`, dataFolders);
  const folderFiltered = activeFolder
    ? childData?.milestones.filter((m) => m.folder === activeFolder) || []
    : childData?.milestones || [];
  const filteredMilestones = filterAndSort(folderFiltered, search, sort, (m) => [m.title, m.description || "", m.category]);

  // Auto-select age range based on child's age
  useMemo(() => {
    if (childData?.child?.birthDate) {
      const years = differenceInYears(new Date(), new Date(childData.child.birthDate));
      if (years < 1) setSelectedAgeRange("0-1");
      else if (years < 2) setSelectedAgeRange("1-2");
      else if (years < 3) setSelectedAgeRange("2-3");
      else if (years < 5) setSelectedAgeRange("3-5");
      else if (years < 8) setSelectedAgeRange("5-8");
      else setSelectedAgeRange("8-12");
    }
  }, [childData?.child?.birthDate]);

  // Existing milestone titles for cross-referencing checklist
  const existingTitles = useMemo(() => {
    return new Set((childData?.milestones || []).map((m) => m.title.toLowerCase()));
  }, [childData?.milestones]);

  if (!selectedChildId || !childData?.child) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-center">
        <p className="text-xl text-[oklch(0.7_0.02_90)] uppercase font-bold">
          Select a miner from home
        </p>
      </div>
    );
  }

  const handleCelebrate = (id: string) => {
    playXpOrb();
    setCelebratingId(id);
    setTimeout(() => setCelebratingId(null), 1500);
  };

  const handleChecklistToggle = (item: { title: string; category: string }) => {
    if (existingTitles.has(item.title.toLowerCase())) return; // Already achieved
    addMilestone({
      childId: selectedChildId,
      date: format(new Date(), "yyyy-MM-dd"),
      title: item.title,
      category: "achievement",
    });
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
    showAchievement("Milestone Checked!", `${item.title} achieved!`);
  };

  const checklistItems = milestoneChecklist.filter((item) => item.ageRange === selectedAgeRange);
  const checklistByCategory = Object.groupBy
    ? Object.groupBy(checklistItems, (item) => item.category)
    : checklistItems.reduce((acc, item) => {
        (acc[item.category] = acc[item.category] || []).push(item);
        return acc;
      }, {} as Record<string, typeof checklistItems>);

  return (
    <div className="space-y-6 pb-4 animate-slide-up">
      <ChestAnimation trigger={showChest} />
      <Confetti trigger={showConfetti} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center border-4 border-[oklch(0.4_0.18_25)] bg-[oklch(0.55_0.22_25)] enchant-glow"
            style={{ imageRendering: 'pixelated' }}
          >
            <Star className="h-6 w-6 text-[oklch(0.98_0_0)]" fill="currentColor" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">Stars</h2>
            <p className="text-base text-[oklch(0.7_0.02_90)]">
              {childData.child.nickname || childData.child.name}&apos;s achievements
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* View mode toggle */}
          <button
            onClick={() => setViewMode(viewMode === "timeline" ? "checklist" : "timeline")}
            className={`border-4 border-[oklch(0.3_0.04_55)] p-2 transition-colors ${
              viewMode === "checklist" ? "bg-[oklch(0.7_0.2_85)]" : "bg-[oklch(0.45_0.08_55)]"
            }`}
            style={{ imageRendering: 'pixelated' }}
            title={viewMode === "timeline" ? "Switch to Checklist" : "Switch to Timeline"}
          >
            {viewMode === "timeline" ? <List className="h-5 w-5 text-[oklch(0.98_0_0)]" /> : <Clock className="h-5 w-5 text-[oklch(0.98_0_0)]" />}
          </button>
          <CartoonButton color="redstone" onClick={() => setShowForm(true)}>
            <Plus className="h-5 w-5" />
          </CartoonButton>
        </div>
      </div>

      {viewMode === "checklist" ? (
        <>
          {/* Age Range Selector */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {ageRanges.map((range) => (
              <button
                key={range}
                onClick={() => setSelectedAgeRange(range)}
                className={`border-4 px-3 py-2 text-sm font-bold uppercase whitespace-nowrap transition-all ${
                  selectedAgeRange === range
                    ? "border-[oklch(0.98_0_0)] bg-[oklch(0.7_0.2_85)] text-[oklch(0.98_0_0)] -translate-y-1"
                    : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
                }`}
                style={{ imageRendering: 'pixelated' }}
              >
                {ageRangeLabels[range]}
              </button>
            ))}
          </div>

          {/* Checklist by Category */}
          {(["motor", "language", "social", "cognitive"] as const).map((cat) => {
            const items = (checklistByCategory as any)?.[cat] || [];
            if (items.length === 0) return null;
            return (
              <div key={cat}>
                <h3 className="mb-2 text-lg font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">
                  {checklistCategoryLabels[cat]}
                </h3>
                <div className="space-y-2">
                  {items.map((item: any) => {
                    const achieved = existingTitles.has(item.title.toLowerCase());
                    return (
                      <CartoonCard
                        key={item.id}
                        color={achieved ? "grass" : "dirt"}
                        onClick={() => handleChecklistToggle(item)}
                        className={achieved ? "opacity-80" : ""}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-8 w-8 items-center justify-center border-4 ${
                              achieved
                                ? "border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)]"
                                : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)]"
                            }`}
                            style={{ imageRendering: 'pixelated' }}
                          >
                            {achieved && <Check className="h-4 w-4 text-[oklch(0.98_0_0)]" />}
                          </div>
                          <span className={`text-base font-bold uppercase ${
                            achieved ? "text-[oklch(0.7_0.02_90)] line-through" : "text-[oklch(0.98_0_0)]"
                          }`}>
                            {item.title}
                          </span>
                        </div>
                      </CartoonCard>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </>
      ) : (
        <>
          {/* Category Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {(Object.keys(categoryLabels) as Milestone["category"][]).map((cat) => {
              const Icon = categoryIcons[cat];
              const count = childData.milestones.filter((m) => m.category === cat).length;
              const colors = {
                first: "border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)]",
                achievement: "border-[oklch(0.5_0.15_85)] bg-[oklch(0.7_0.2_85)]",
                memory: "border-[oklch(0.5_0.1_200)] bg-[oklch(0.7_0.15_200)]",
                skill: "border-[oklch(0.4_0.18_25)] bg-[oklch(0.55_0.22_25)]",
              };
              return (
                <div
                  key={cat}
                  className={`flex items-center gap-2 border-4 px-3 py-2 text-base font-bold whitespace-nowrap text-[oklch(0.98_0_0)] uppercase ${colors[cat]}`}
                  style={{ imageRendering: 'pixelated' }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{categoryLabels[cat]}</span>
                  <span className="border-2 border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] px-2 py-0.5 text-sm">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Folder Tabs */}
          <FolderTabs folders={folders} activeFolder={activeFolder} onSelect={setActiveFolder} onCreateFolder={addFolder} />

          {/* Search & Sort */}
          <SearchSortBar search={search} onSearchChange={setSearch} sort={sort} onSortChange={setSort} placeholder="Search milestones..." />

          {/* Milestones Timeline */}
          {filteredMilestones.length === 0 ? (
            <CartoonCard color="gold" animated={false}>
              <div className="flex flex-col items-center py-8 text-center">
                <Star className="h-16 w-16 text-[oklch(0.5_0.1_85)]" />
                <p className="mt-4 text-xl font-bold text-[oklch(0.98_0_0)] uppercase">
                  {search ? "No Matching Stars" : "No Achievements Yet"}
                </p>
                <p className="mt-1 text-base text-[oklch(0.85_0.02_90)]">
                  {search ? "Try a different search" : "Record special moments!"}
                </p>
              </div>
            </CartoonCard>
          ) : (
            <div className="relative space-y-4">
              {/* Timeline line */}
              <div
                className="absolute left-6 top-0 bottom-0 w-2 bg-[oklch(0.7_0.2_85)]"
                style={{ imageRendering: 'pixelated' }}
              />

              {filteredMilestones.map((milestone) => {
                const Icon = categoryIcons[milestone.category];
                return (
                  <div
                    key={milestone.id}
                    className="relative pl-14 animate-slide-up"
                  >
                    {/* Timeline dot */}
                    <div
                      className="absolute left-4 top-4 flex h-6 w-6 items-center justify-center border-4 border-[oklch(0.3_0.04_55)]"
                      style={{
                        backgroundColor:
                          milestone.category === "first"
                            ? "oklch(0.55 0.18 140)"
                            : milestone.category === "achievement"
                            ? "oklch(0.7 0.2 85)"
                            : milestone.category === "memory"
                            ? "oklch(0.7 0.15 200)"
                            : "oklch(0.55 0.22 25)",
                        imageRendering: 'pixelated',
                      }}
                    />

                    <SwipeableCard
                      onEdit={() => setEditingMilestone(milestone)}
                      onDelete={() => setDeleteTarget(milestone.id)}
                    >
                      <CartoonCard
                        color={categoryColors[milestone.category]}
                        onClick={() => handleCelebrate(milestone.id)}
                        className="relative overflow-visible"
                      >
                        <StarBurst show={celebratingId === milestone.id} />

                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Icon className="h-5 w-5 text-[oklch(0.98_0_0)]" />
                              <span className="text-sm font-bold text-[oklch(0.85_0.02_90)] uppercase tracking-wide">
                                {categoryLabels[milestone.category]}
                              </span>
                            </div>
                            <h3 className="mt-1 text-xl font-bold text-[oklch(0.98_0_0)] uppercase">
                              {milestone.title}
                            </h3>
                            <p className="mt-1 text-base text-[oklch(0.8_0.02_90)]">
                              {format(new Date(milestone.date), "MMMM d, yyyy")}
                            </p>
                            {milestone.description && (
                              <p className="mt-2 text-base text-[oklch(0.9_0_0)]">
                                {milestone.description}
                              </p>
                            )}
                          </div>
                          <div className="hidden sm:flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
                            <ShareMilestoneButton
                              title={milestone.title}
                              date={format(new Date(milestone.date), "MMMM d, yyyy")}
                              category={categoryLabels[milestone.category]}
                              className="!p-2"
                            />
                            <button
                              onClick={() => setEditingMilestone(milestone)}
                              className="border-4 border-[oklch(0.5_0.1_200)] bg-[oklch(0.7_0.15_200)] p-2 hover:bg-[oklch(0.75_0.15_200)] transition-colors"
                              style={{ imageRendering: 'pixelated' }}
                            >
                              <Pencil className="h-4 w-4 text-[oklch(0.98_0_0)]" />
                            </button>
                            <BlockBreakDelete onDelete={() => setDeleteTarget(milestone.id)} />
                          </div>
                        </div>
                      </CartoonCard>
                    </SwipeableCard>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onConfirm={() => {
          if (deleteTarget) deleteMilestone(deleteTarget);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Add Form Modal */}
      {showForm && (
        <MilestoneFormModal
          childId={selectedChildId}
          existingFolders={folders}
          onCreateFolder={addFolder}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
            showAchievement("Star Earned!", "A new milestone has been recorded");
          }}
        />
      )}

      {/* Edit Form Modal */}
      {editingMilestone && (
        <MilestoneFormModal
          childId={selectedChildId}
          editMilestone={editingMilestone}
          existingFolders={folders}
          onCreateFolder={addFolder}
          onClose={() => setEditingMilestone(null)}
          onSuccess={() => {
            showAchievement("Star Updated!", "Milestone modified");
          }}
        />
      )}
    </div>
  );
}

function MilestoneFormModal({
  childId,
  editMilestone,
  existingFolders,
  onCreateFolder,
  onClose,
  onSuccess,
}: {
  childId: string;
  editMilestone?: Milestone;
  existingFolders: string[];
  onCreateFolder?: (name: string) => void;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { addMilestone, updateMilestone } = useData();
  const isEdit = !!editMilestone;
  const [date, setDate] = useState(editMilestone?.date || format(new Date(), "yyyy-MM-dd"));
  const [title, setTitle] = useState(editMilestone?.title || "");
  const [description, setDescription] = useState(editMilestone?.description || "");
  const [category, setCategory] = useState<Milestone["category"]>(editMilestone?.category || "first");
  const [folder, setFolder] = useState(editMilestone?.folder || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const data = {
      date,
      title,
      description: description || undefined,
      category,
      folder: folder || undefined,
    };

    if (isEdit) {
      updateMilestone(editMilestone.id, data);
    } else {
      addMilestone({ childId, ...data });
    }

    onSuccess();
    onClose();
  };

  const categories: { value: Milestone["category"]; label: string; Icon: typeof Star; color: string }[] = [
    { value: "first", label: "First", Icon: Baby, color: "bg-[oklch(0.55_0.18_140)]" },
    { value: "achievement", label: "Award", Icon: Trophy, color: "bg-[oklch(0.7_0.2_85)]" },
    { value: "memory", label: "Memory", Icon: Heart, color: "bg-[oklch(0.7_0.15_200)]" },
    { value: "skill", label: "Skill", Icon: Zap, color: "bg-[oklch(0.55_0.22_25)]" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[oklch(0.1_0_0)]/70 p-4 pb-24 overflow-y-auto">
      <div
        className="w-full max-w-md animate-bounce-in border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-6 my-4"
        style={{
          imageRendering: 'pixelated',
          boxShadow: 'inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)'
        }}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-[oklch(0.7_0.2_85)]" />
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase">{isEdit ? "Edit Star" : "Add Star"}</h2>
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
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">What Happened? *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="First steps, Lost tooth..."
              required
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">When?</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] focus:border-[oklch(0.7_0.2_85)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Category</label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`flex items-center gap-2 border-4 px-3 py-3 text-base font-bold uppercase transition-all ${
                    category === cat.value
                      ? `border-[oklch(0.98_0_0)] ${cat.color} text-[oklch(0.98_0_0)] -translate-y-1`
                      : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
                  }`}
                  style={{ imageRendering: 'pixelated' }}
                >
                  <cat.Icon className="h-4 w-4" />
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <FolderPicker value={folder} onChange={setFolder} existingFolders={existingFolders} onCreateFolder={onCreateFolder} />

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Details</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell us more..."
              rows={3}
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
