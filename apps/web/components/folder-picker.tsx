"use client";

import { useState, useEffect, useCallback } from "react";
import { FolderOpen, Plus, X } from "lucide-react";

// Persist user-created folders per tab in localStorage
export function useFolders(tabKey: string, dataFolders: string[]) {
  const storageKey = `kiddicraft-folders-${tabKey}`;
  const [customFolders, setCustomFolders] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(customFolders));
  }, [customFolders, storageKey]);

  const allFolders = [...new Set([...dataFolders, ...customFolders])];

  const addFolder = useCallback((name: string) => {
    setCustomFolders((prev) => prev.includes(name) ? prev : [...prev, name]);
  }, []);

  return { allFolders, addFolder };
}

export function FolderPicker({
  value,
  onChange,
  existingFolders,
  onCreateFolder,
}: {
  value: string;
  onChange: (folder: string) => void;
  existingFolders: string[];
  onCreateFolder?: (name: string) => void;
}) {
  const [showNew, setShowNew] = useState(false);
  const [newFolder, setNewFolder] = useState("");

  const handleCreate = () => {
    if (newFolder.trim()) {
      onChange(newFolder.trim());
      if (onCreateFolder) onCreateFolder(newFolder.trim());
      setShowNew(false);
      setNewFolder("");
    }
  };

  return (
    <div>
      <label className="mb-2 block text-lg font-bold text-[oklch(0.98_0_0)] uppercase">
        Folder
      </label>
      <div className="flex flex-wrap gap-2">
        {/* No folder option */}
        <button
          type="button"
          onClick={() => onChange("")}
          className={`border-4 px-3 py-2 text-sm font-bold uppercase transition-all ${
            !value
              ? "border-[oklch(0.98_0_0)] bg-[oklch(0.5_0.02_250)] text-[oklch(0.98_0_0)] -translate-y-1"
              : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
          }`}
        >
          None
        </button>

        {/* Existing folders */}
        {existingFolders.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => onChange(f)}
            className={`flex items-center gap-1 border-4 px-3 py-2 text-sm font-bold uppercase transition-all ${
              value === f
                ? "border-[oklch(0.98_0_0)] bg-[oklch(0.7_0.2_85)] text-[oklch(0.98_0_0)] -translate-y-1"
                : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
            }`}
          >
            <FolderOpen className="h-3 w-3" />
            {f}
          </button>
        ))}

        {/* New folder */}
        {showNew ? (
          <div className="flex gap-1">
            <input
              type="text"
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleCreate())}
              placeholder="Name..."
              autoFocus
              className="w-24 border-4 border-[oklch(0.5_0.15_85)] bg-[oklch(0.35_0.05_55)] px-2 py-1 text-sm font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCreate}
              className="border-4 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] px-2 py-1 text-[oklch(0.98_0_0)]"
            >
              <Plus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => { setShowNew(false); setNewFolder(""); }}
              className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] px-2 py-1 text-[oklch(0.8_0.02_90)]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowNew(true)}
            className="flex items-center gap-1 border-4 border-dashed border-[oklch(0.5_0.05_55)] bg-[oklch(0.38_0.05_55)] px-3 py-2 text-sm font-bold text-[oklch(0.7_0.02_90)] uppercase hover:border-[oklch(0.7_0.2_85)] hover:text-[oklch(0.9_0_0)] transition-colors"
          >
            <Plus className="h-3 w-3" />
            New
          </button>
        )}
      </div>
    </div>
  );
}

export function FolderTabs({
  folders,
  activeFolder,
  onSelect,
  onCreateFolder,
}: {
  folders: string[];
  activeFolder: string | null;
  onSelect: (folder: string | null) => void;
  onCreateFolder?: (name: string) => void;
}) {
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");

  const handleCreate = () => {
    if (newName.trim()) {
      if (onCreateFolder) onCreateFolder(newName.trim());
      onSelect(newName.trim());
      setShowNew(false);
      setNewName("");
    }
  };

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 items-center">
      <button
        onClick={() => onSelect(null)}
        className={`flex items-center gap-1 border-4 px-3 py-2 text-sm font-bold uppercase whitespace-nowrap transition-all ${
          activeFolder === null
            ? "border-[oklch(0.98_0_0)] bg-[oklch(0.5_0.02_250)] text-[oklch(0.98_0_0)] -translate-y-1"
            : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
        }`}
        style={{ imageRendering: 'pixelated' }}
      >
        All
      </button>
      {folders.map((f) => (
        <button
          key={f}
          onClick={() => onSelect(f)}
          className={`flex items-center gap-1 border-4 px-3 py-2 text-sm font-bold uppercase whitespace-nowrap transition-all ${
            activeFolder === f
              ? "border-[oklch(0.98_0_0)] bg-[oklch(0.7_0.2_85)] text-[oklch(0.98_0_0)] -translate-y-1"
              : "border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] text-[oklch(0.8_0.02_90)]"
          }`}
          style={{ imageRendering: 'pixelated' }}
        >
          <FolderOpen className="h-3 w-3" />
          {f}
        </button>
      ))}
      {showNew ? (
        <div className="flex gap-1 flex-shrink-0">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="Name..."
            autoFocus
            className="w-24 border-4 border-[oklch(0.5_0.15_85)] bg-[oklch(0.35_0.05_55)] px-2 py-1 text-sm font-bold text-[oklch(0.98_0_0)] placeholder:text-[oklch(0.6_0.02_90)] focus:outline-none"
          />
          <button
            onClick={handleCreate}
            className="border-4 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] px-2 py-1 text-[oklch(0.98_0_0)]"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            onClick={() => { setShowNew(false); setNewName(""); }}
            className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] px-2 py-1 text-[oklch(0.8_0.02_90)]"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-1 border-4 border-dashed border-[oklch(0.5_0.05_55)] bg-[oklch(0.38_0.05_55)] px-3 py-2 text-sm font-bold text-[oklch(0.7_0.02_90)] uppercase whitespace-nowrap hover:border-[oklch(0.7_0.2_85)] hover:text-[oklch(0.9_0_0)] transition-colors flex-shrink-0"
          style={{ imageRendering: 'pixelated' }}
        >
          <Plus className="h-3 w-3" />
          Folder
        </button>
      )}
    </div>
  );
}
