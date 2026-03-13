"use client";

import { useState, useRef } from "react";
import { Plus, Palette, Image, Brush, Scissors, Monitor, MoreHorizontal, X, Pickaxe, Pencil, Upload, ChevronLeft, ChevronRight } from "lucide-react";
import { CartoonCard, CartoonButton } from "../cartoon-card";
import { useData } from "@/lib/data-context";
import { format } from "date-fns";
import { Confetti } from "../floating-decorations";
import { useAchievement } from "../achievement-toast";
import { playBlockBreak } from "@/lib/sounds";
import { BlockBreakDelete } from "../block-break-delete";
import { ChestAnimation } from "../chest-animation";
import { FolderPicker, FolderTabs, useFolders } from "../folder-picker";
import { SearchSortBar, filterAndSort, SortMode } from "../search-sort-bar";
import { ConfirmDialog } from "../confirm-dialog";
import { Lightbox } from "../lightbox";
import { ShareButton } from "../share-button";
import { api } from "@/lib/api";
import type { ArtWork } from "@/lib/types";

const categoryIcons = {
  drawing: Brush,
  painting: Palette,
  craft: Scissors,
  digital: Monitor,
  other: MoreHorizontal,
};

const categoryColors = {
  drawing: "grass" as const,
  painting: "diamond" as const,
  craft: "gold" as const,
  digital: "redstone" as const,
  other: "stone" as const,
};

export function ArtTab() {
  const { selectedChildId, getChildData, deleteArtwork, updateArtwork } = useData();
  const { showAchievement } = useAchievement();
  const [showForm, setShowForm] = useState(false);
  const [editingArt, setEditingArt] = useState<ArtWork | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [selectedArt, setSelectedArt] = useState<ArtWork | null>(null);
  const [showChest, setShowChest] = useState(true);
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortMode>("newest");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const childData = selectedChildId ? getChildData(selectedChildId) : null;
  const dataFolders = [...new Set(childData?.artworks.map((a) => a.folder).filter(Boolean) as string[])];
  const { allFolders: folders, addFolder } = useFolders(`art-${selectedChildId}`, dataFolders);
  const folderFiltered = activeFolder
    ? childData?.artworks.filter((a) => a.folder === activeFolder) || []
    : childData?.artworks || [];
  const filteredArtworks = filterAndSort(folderFiltered, search, sort, (a) => [a.title, a.description || "", a.category]);

  if (!selectedChildId || !childData?.child) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-center">
        <p className="text-xl text-[oklch(0.7_0.02_90)] uppercase font-bold">
          Select a miner from home
        </p>
      </div>
    );
  }

  const getImageUrl = (url: string) => url.startsWith("/api") ? `http://localhost:6001${url}` : url;

  return (
    <div className="space-y-6 pb-4 animate-slide-up">
      <ChestAnimation trigger={showChest} />
      <Confetti trigger={showConfetti} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center border-4 border-[oklch(0.45_0.15_150)] bg-[oklch(0.6_0.2_150)]"
            style={{ imageRendering: 'pixelated' }}
          >
            <Palette className="h-6 w-6 text-[oklch(0.98_0_0)]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">Art</h2>
            <p className="text-base text-[oklch(0.7_0.02_90)]">
              {childData.child.nickname || childData.child.name}&apos;s builds
            </p>
          </div>
        </div>
        <CartoonButton color="grass" onClick={() => setShowForm(true)}>
          <Plus className="h-5 w-5" />
        </CartoonButton>
      </div>

      {/* Folder Tabs */}
      <FolderTabs folders={folders} activeFolder={activeFolder} onSelect={setActiveFolder} onCreateFolder={addFolder} />

      {/* Search & Sort */}
      <SearchSortBar search={search} onSearchChange={setSearch} sort={sort} onSortChange={setSort} placeholder="Search art..." />

      {/* Art Grid */}
      {filteredArtworks.length === 0 ? (
        <CartoonCard color="grass" animated={false}>
          <div className="flex flex-col items-center py-8 text-center">
            <Image className="h-16 w-16 text-[oklch(0.4_0.12_140)]" />
            <p className="mt-4 text-xl font-bold text-[oklch(0.98_0_0)] uppercase">
              {search ? "No Matching Art" : "No Artwork Yet"}
            </p>
            <p className="mt-1 text-base text-[oklch(0.85_0.02_90)]">
              {search ? "Try a different search" : "Start the art collection!"}
            </p>
          </div>
        </CartoonCard>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {filteredArtworks.map((art) => {
            const Icon = categoryIcons[art.category];
            return (
              <CartoonCard
                key={art.id}
                color={categoryColors[art.category]}
                onClick={() => setSelectedArt(art)}
                className="animate-bounce-in"
              >
                <div
                  className="aspect-square overflow-hidden border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] flex items-center justify-center"
                  style={{ imageRendering: 'pixelated' }}
                >
                  {art.imageUrl ? (
                    <img
                      src={getImageUrl(art.imageUrl)}
                      alt={art.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Icon className="h-12 w-12 text-[oklch(0.5_0.05_55)]" />
                  )}
                </div>
                <div className="mt-3">
                  <h3 className="font-bold text-[oklch(0.98_0_0)] line-clamp-1 uppercase">
                    {art.title}
                  </h3>
                  <p className="text-sm text-[oklch(0.8_0.02_90)]">
                    {format(new Date(art.date), "MMM d, yyyy")}
                  </p>
                </div>
              </CartoonCard>
            );
          })}
        </div>
      )}

      {/* Add Form Modal */}
      {showForm && (
        <ArtFormModal
          childId={selectedChildId}
          existingFolders={folders}
          onCreateFolder={addFolder}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
            showAchievement("New Art Added!", "A masterpiece joins the collection");
          }}
        />
      )}

      {/* Edit Form Modal */}
      {editingArt && (
        <ArtFormModal
          childId={selectedChildId}
          editArt={editingArt}
          existingFolders={folders}
          onCreateFolder={addFolder}
          onClose={() => setEditingArt(null)}
          onSuccess={() => {
            showAchievement("Art Updated!", "Masterpiece modified");
          }}
        />
      )}

      {/* Art Detail Modal */}
      {selectedArt && (() => {
        const currentIndex = filteredArtworks.findIndex((a) => a.id === selectedArt.id);
        const hasPrev = currentIndex > 0;
        const hasNext = currentIndex < filteredArtworks.length - 1;
        const goTo = (idx: number) => setSelectedArt(filteredArtworks[idx]);

        return (
          <div className="fixed inset-0 z-[55] flex items-start justify-center bg-[oklch(0.1_0_0)]/70 p-4 pb-20 overflow-y-auto">
            {/* Prev Arrow */}
            {hasPrev && (
              <button
                onClick={() => goTo(currentIndex - 1)}
                className="absolute left-2 z-[56] border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-2 hover:bg-[oklch(0.55_0.08_55)] transition-colors"
                style={{ imageRendering: "pixelated" }}
              >
                <ChevronLeft className="h-6 w-6 text-[oklch(0.98_0_0)]" />
              </button>
            )}

            {/* Next Arrow */}
            {hasNext && (
              <button
                onClick={() => goTo(currentIndex + 1)}
                className="absolute right-2 z-[56] border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-2 hover:bg-[oklch(0.55_0.08_55)] transition-colors"
                style={{ imageRendering: "pixelated" }}
              >
                <ChevronRight className="h-6 w-6 text-[oklch(0.98_0_0)]" />
              </button>
            )}

            <div
              className="w-full max-w-md animate-bounce-in border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-6"
              style={{
                imageRendering: 'pixelated',
                boxShadow: 'inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)'
              }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase">{selectedArt.title}</h2>
                  <p className="text-xs text-[oklch(0.7_0.02_90)] uppercase">
                    {currentIndex + 1} / {filteredArtworks.length}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedArt(null)}
                  className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.5_0.02_250)] p-2 hover:bg-[oklch(0.55_0.02_250)]"
                >
                  <X className="h-5 w-5 text-[oklch(0.98_0_0)]" />
                </button>
              </div>

              {selectedArt.imageUrl && (
                <div
                  className="mb-4 overflow-hidden border-4 border-[oklch(0.3_0.04_55)] cursor-pointer"
                  onClick={() => setLightboxSrc(getImageUrl(selectedArt.imageUrl!))}
                >
                  <img
                    src={getImageUrl(selectedArt.imageUrl)}
                    alt={selectedArt.title}
                    className="w-full object-contain"
                  />
                </div>
              )}

              <p className="text-base text-[oklch(0.8_0.02_90)]">
                {format(new Date(selectedArt.date), "MMMM d, yyyy")}
              </p>

              {selectedArt.description && (
                <p className="mt-2 text-lg text-[oklch(0.9_0_0)]">{selectedArt.description}</p>
              )}

              <div className="mt-4 flex gap-3">
                <div className="flex-1 flex justify-center">
                  <BlockBreakDelete onDelete={() => { deleteArtwork(selectedArt.id); setSelectedArt(null); }} />
                </div>
                <CartoonButton
                  color="diamond"
                  onClick={() => { setEditingArt(selectedArt); setSelectedArt(null); }}
                  className="flex-1"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Pencil className="h-4 w-4" />
                    Edit
                  </span>
                </CartoonButton>
                {selectedArt.imageUrl && (
                  <ShareButton
                    title={selectedArt.title}
                    text={`${selectedArt.title} — ${selectedArt.category} | KiddiCraft`}
                    imageUrl={selectedArt.imageUrl}
                    className="flex-1"
                  />
                )}
                <CartoonButton
                  color="stone"
                  onClick={() => setSelectedArt(null)}
                  className="flex-1"
                >
                  Close
                </CartoonButton>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Lightbox */}
      {lightboxSrc && (
        <Lightbox
          src={lightboxSrc}
          alt="Art fullscreen"
          onClose={() => setLightboxSrc(null)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onConfirm={() => {
          if (deleteTarget) deleteArtwork(deleteTarget);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function ArtFormModal({
  childId,
  editArt,
  existingFolders,
  onCreateFolder,
  onClose,
  onSuccess,
}: {
  childId: string;
  editArt?: ArtWork;
  existingFolders: string[];
  onCreateFolder?: (name: string) => void;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { addArtwork, updateArtwork } = useData();
  const isEdit = !!editArt;
  const [date, setDate] = useState(editArt?.date || format(new Date(), "yyyy-MM-dd"));
  const [title, setTitle] = useState(editArt?.title || "");
  const [description, setDescription] = useState(editArt?.description || "");
  const [category, setCategory] = useState<ArtWork["category"]>(editArt?.category || "drawing");
  const [imageUrl, setImageUrl] = useState(editArt?.imageUrl || "");
  const [folder, setFolder] = useState(editArt?.folder || "");
  const [uploading, setUploading] = useState(false);
  const [previewName, setPreviewName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await api.uploadFile(file);
      setImageUrl(result.url);
      setPreviewName(result.name);
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const data = {
      date,
      title,
      description: description || undefined,
      category,
      imageUrl: imageUrl || undefined,
      folder: folder || undefined,
    };

    if (isEdit) {
      updateArtwork(editArt.id, data);
    } else {
      addArtwork({ childId, ...data });
    }

    onSuccess();
    onClose();
  };

  const categories: { value: ArtWork["category"]; label: string }[] = [
    { value: "drawing", label: "Drawing" },
    { value: "painting", label: "Painting" },
    { value: "craft", label: "Craft" },
    { value: "digital", label: "Digital" },
    { value: "other", label: "Other" },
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
            <Brush className="h-6 w-6 text-[oklch(0.6_0.2_150)]" />
            <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase">{isEdit ? "Edit Art" : "Add Art"}</h2>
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
              placeholder="Name this build"
              required
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Category</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`border-4 px-3 py-2 text-base font-bold uppercase transition-all ${
                    category === cat.value
                      ? "border-[oklch(0.98_0_0)] bg-[oklch(0.55_0.18_140)] text-[oklch(0.98_0_0)] -translate-y-1"
                      : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Image</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            {imageUrl ? (
              <div className="space-y-2">
                <div className="relative border-4 border-[oklch(0.3_0.04_55)] overflow-hidden">
                  <img
                    src={imageUrl.startsWith("/api") ? `http://localhost:6001${imageUrl}` : imageUrl}
                    alt="Preview"
                    className="w-full h-32 object-cover"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="flex-1 flex items-center justify-center gap-2 border-4 border-[oklch(0.5_0.1_200)] bg-[oklch(0.7_0.15_200)] px-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] uppercase hover:bg-[oklch(0.75_0.15_200)] transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => { setImageUrl(""); setPreviewName(""); }}
                    className="border-4 border-[oklch(0.4_0.18_25)] bg-[oklch(0.55_0.22_25)] px-3 py-2 text-base font-bold text-[oklch(0.98_0_0)] uppercase hover:bg-[oklch(0.6_0.22_25)] transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex w-full items-center justify-center gap-2 border-4 border-dashed border-[oklch(0.5_0.05_55)] bg-[oklch(0.38_0.05_55)] px-4 py-6 text-base font-bold text-[oklch(0.7_0.02_90)] uppercase hover:border-[oklch(0.55_0.18_140)] hover:text-[oklch(0.9_0_0)] transition-colors"
              >
                <Upload className="h-5 w-5" />
                {uploading ? "Uploading..." : "Upload Image"}
              </button>
            )}
          </div>

          <FolderPicker value={folder} onChange={setFolder} existingFolders={existingFolders} onCreateFolder={onCreateFolder} />

          <div>
            <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the art..."
              rows={2}
              className="w-full border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.05_55)] px-4 py-3 text-lg font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:border-[oklch(0.55_0.18_140)] focus:outline-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <CartoonButton type="button" color="stone" onClick={onClose} className="flex-1">
              Cancel
            </CartoonButton>
            <CartoonButton type="submit" color="grass" className="flex-1">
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
