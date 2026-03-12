"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { Child, GrowthRecord, SchoolReport, ArtWork, Milestone, JournalEntry, Reminder, KidData } from "./types";
import { api } from "./api";

interface DataContextType {
  data: KidData;
  selectedChildId: string | null;
  setSelectedChildId: (id: string | null) => void;
  addChild: (child: Omit<Child, "id">) => void;
  updateChild: (id: string, updates: Partial<Child>) => void;
  deleteChild: (id: string) => void;
  addGrowthRecord: (record: Omit<GrowthRecord, "id">) => void;
  updateGrowthRecord: (id: string, updates: Partial<GrowthRecord>) => void;
  deleteGrowthRecord: (id: string) => void;
  addSchoolReport: (report: Omit<SchoolReport, "id">) => void;
  updateSchoolReport: (id: string, updates: Partial<SchoolReport>) => void;
  deleteSchoolReport: (id: string) => void;
  addArtwork: (artwork: Omit<ArtWork, "id">) => void;
  updateArtwork: (id: string, updates: Partial<ArtWork>) => void;
  deleteArtwork: (id: string) => void;
  addMilestone: (milestone: Omit<Milestone, "id">) => void;
  updateMilestone: (id: string, updates: Partial<Milestone>) => void;
  deleteMilestone: (id: string) => void;
  addJournalEntry: (entry: Omit<JournalEntry, "id">) => void;
  updateJournalEntry: (id: string, updates: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: string) => void;
  addReminder: (reminder: Omit<Reminder, "id">) => void;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  getChildData: (childId: string) => {
    child: Child | undefined;
    growthRecords: GrowthRecord[];
    schoolReports: SchoolReport[];
    artworks: ArtWork[];
    milestones: Milestone[];
    journalEntries: JournalEntry[];
    reminders: Reminder[];
  };
  isLoading: boolean;
}

const defaultData: KidData = {
  children: [],
  growthRecords: [],
  schoolReports: [],
  artworks: [],
  milestones: [],
  journalEntries: [],
  reminders: [],
};

const DataContext = createContext<DataContextType | undefined>(undefined);

// Map snake_case API response to camelCase frontend types
function mapChild(c: any): Child {
  return { id: c.id, name: c.name, nickname: c.nickname, birthDate: c.birthDate || c.birth_date, avatar: c.avatar, favoriteColor: c.favoriteColor || c.favorite_color };
}
function mapGrowth(r: any): GrowthRecord {
  return { id: r.id, childId: r.childId || r.child_id, date: r.date, height: r.height, weight: r.weight, notes: r.notes };
}
function mapSchool(r: any): SchoolReport {
  return { id: r.id, childId: r.childId || r.child_id, date: r.date, title: r.title, grade: r.grade, percentile: r.percentile, subject: r.subject, teacherNotes: r.teacherNotes || r.teacher_notes, achievements: r.achievements || [], documentUrl: r.documentUrl || r.document_url, documentName: r.documentName || r.document_name, folder: r.folder };
}
function mapArt(a: any): ArtWork {
  return { id: a.id, childId: a.childId || a.child_id, date: a.date, title: a.title, description: a.description, imageUrl: a.imageUrl || a.image_url, category: a.category, folder: a.folder };
}
function mapMilestone(m: any): Milestone {
  return { id: m.id, childId: m.childId || m.child_id, date: m.date, title: m.title, description: m.description, category: m.category, icon: m.icon, folder: m.folder };
}
function mapJournal(j: any): JournalEntry {
  return { id: j.id, childId: j.childId || j.child_id, date: j.date, title: j.title, content: j.content, mood: j.mood, folder: j.folder };
}
function mapReminder(r: any): Reminder {
  return { id: r.id, childId: r.childId || r.child_id, title: r.title, description: r.description, dueDate: r.dueDate || r.due_date, category: r.category, completed: !!(r.completed) };
}

export function DataProvider({ children: childrenProp }: { children: ReactNode }) {
  const [data, setData] = useState<KidData>(defaultData);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load all children on mount
  useEffect(() => {
    api.getChildren()
      .then(async (kids) => {
        const mappedKids = kids.map(mapChild);
        const allGrowth: GrowthRecord[] = [];
        const allSchool: SchoolReport[] = [];
        const allArt: ArtWork[] = [];
        const allMilestones: Milestone[] = [];
        const allJournal: JournalEntry[] = [];
        const allReminders: Reminder[] = [];

        await Promise.allSettled(
          mappedKids.map(async (kid) => {
            const [growth, school, art, miles, journal, reminders] = await Promise.allSettled([
              api.getGrowth(kid.id),
              api.getSchool(kid.id),
              api.getArt(kid.id),
              api.getMilestones(kid.id),
              api.getJournal(kid.id),
              api.getReminders(kid.id),
            ]);
            if (growth.status === "fulfilled") allGrowth.push(...growth.value.map(mapGrowth));
            if (school.status === "fulfilled") allSchool.push(...school.value.map(mapSchool));
            if (art.status === "fulfilled") allArt.push(...art.value.map(mapArt));
            if (miles.status === "fulfilled") allMilestones.push(...miles.value.map(mapMilestone));
            if (journal.status === "fulfilled") allJournal.push(...journal.value.map(mapJournal));
            if (reminders.status === "fulfilled") allReminders.push(...reminders.value.map(mapReminder));
          })
        );

        setData({
          children: mappedKids,
          growthRecords: allGrowth,
          schoolReports: allSchool,
          artworks: allArt,
          milestones: allMilestones,
          journalEntries: allJournal,
          reminders: allReminders,
        });

        if (mappedKids.length > 0) {
          setSelectedChildId(mappedKids[0].id);
        }
      })
      .catch((err) => {
        console.error("Failed to load data from API, falling back to localStorage", err);
        const stored = localStorage.getItem("kidditrack-data");
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            setData({ ...defaultData, ...parsed });
            if (parsed.children.length > 0) setSelectedChildId(parsed.children[0].id);
          } catch (e) {
            console.error("Failed to parse stored data", e);
          }
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const addChild = useCallback((child: Omit<Child, "id">) => {
    api.createChild(child).then((res) => {
      const newChild = mapChild(res);
      setData((prev) => ({ ...prev, children: [...prev.children, newChild] }));
      setSelectedChildId(newChild.id);
    }).catch(console.error);
  }, []);

  const updateChild = useCallback((id: string, updates: Partial<Child>) => {
    api.updateChild(id, updates).then(() => {
      setData((prev) => ({
        ...prev,
        children: prev.children.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      }));
    }).catch(console.error);
  }, []);

  const deleteChild = useCallback((id: string) => {
    api.deleteChild(id).then(() => {
      setData((prev) => ({
        ...prev,
        children: prev.children.filter((c) => c.id !== id),
        growthRecords: prev.growthRecords.filter((r) => r.childId !== id),
        schoolReports: prev.schoolReports.filter((r) => r.childId !== id),
        artworks: prev.artworks.filter((a) => a.childId !== id),
        milestones: prev.milestones.filter((m) => m.childId !== id),
        journalEntries: prev.journalEntries.filter((j) => j.childId !== id),
        reminders: prev.reminders.filter((r) => r.childId !== id),
      }));
      setSelectedChildId((prev) => (prev === id ? null : prev));
    }).catch(console.error);
  }, []);

  const addGrowthRecord = useCallback((record: Omit<GrowthRecord, "id">) => {
    api.createGrowth(record.childId, record).then((res) => {
      setData((prev) => ({ ...prev, growthRecords: [...prev.growthRecords, mapGrowth(res)] }));
    }).catch(console.error);
  }, []);

  const updateGrowthRecord = useCallback((id: string, updates: Partial<GrowthRecord>) => {
    api.updateGrowth(id, updates).then(() => {
      setData((prev) => ({
        ...prev,
        growthRecords: prev.growthRecords.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      }));
    }).catch(console.error);
  }, []);

  const deleteGrowthRecord = useCallback((id: string) => {
    api.deleteGrowth(id).then(() => {
      setData((prev) => ({ ...prev, growthRecords: prev.growthRecords.filter((r) => r.id !== id) }));
    }).catch(console.error);
  }, []);

  const addSchoolReport = useCallback((report: Omit<SchoolReport, "id">) => {
    api.createSchool(report.childId, report).then((res) => {
      setData((prev) => ({ ...prev, schoolReports: [...prev.schoolReports, mapSchool(res)] }));
    }).catch(console.error);
  }, []);

  const updateSchoolReport = useCallback((id: string, updates: Partial<SchoolReport>) => {
    api.updateSchool(id, updates).then(() => {
      setData((prev) => ({
        ...prev,
        schoolReports: prev.schoolReports.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      }));
    }).catch(console.error);
  }, []);

  const deleteSchoolReport = useCallback((id: string) => {
    api.deleteSchool(id).then(() => {
      setData((prev) => ({ ...prev, schoolReports: prev.schoolReports.filter((r) => r.id !== id) }));
    }).catch(console.error);
  }, []);

  const addArtwork = useCallback((artwork: Omit<ArtWork, "id">) => {
    api.createArt(artwork.childId, artwork).then((res) => {
      setData((prev) => ({ ...prev, artworks: [...prev.artworks, mapArt(res)] }));
    }).catch(console.error);
  }, []);

  const updateArtwork = useCallback((id: string, updates: Partial<ArtWork>) => {
    api.updateArt(id, updates).then(() => {
      setData((prev) => ({
        ...prev,
        artworks: prev.artworks.map((a) => (a.id === id ? { ...a, ...updates } : a)),
      }));
    }).catch(console.error);
  }, []);

  const deleteArtwork = useCallback((id: string) => {
    api.deleteArt(id).then(() => {
      setData((prev) => ({ ...prev, artworks: prev.artworks.filter((a) => a.id !== id) }));
    }).catch(console.error);
  }, []);

  const addMilestone = useCallback((milestone: Omit<Milestone, "id">) => {
    api.createMilestone(milestone.childId, milestone).then((res) => {
      setData((prev) => ({ ...prev, milestones: [...prev.milestones, mapMilestone(res)] }));
    }).catch(console.error);
  }, []);

  const updateMilestone = useCallback((id: string, updates: Partial<Milestone>) => {
    api.updateMilestone(id, updates).then(() => {
      setData((prev) => ({
        ...prev,
        milestones: prev.milestones.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      }));
    }).catch(console.error);
  }, []);

  const deleteMilestone = useCallback((id: string) => {
    api.deleteMilestone(id).then(() => {
      setData((prev) => ({ ...prev, milestones: prev.milestones.filter((m) => m.id !== id) }));
    }).catch(console.error);
  }, []);

  const addJournalEntry = useCallback((entry: Omit<JournalEntry, "id">) => {
    api.createJournal(entry.childId, entry).then((res) => {
      setData((prev) => ({ ...prev, journalEntries: [...prev.journalEntries, mapJournal(res)] }));
    }).catch(console.error);
  }, []);

  const updateJournalEntry = useCallback((id: string, updates: Partial<JournalEntry>) => {
    api.updateJournal(id, updates).then(() => {
      setData((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.map((j) => (j.id === id ? { ...j, ...updates } : j)),
      }));
    }).catch(console.error);
  }, []);

  const deleteJournalEntry = useCallback((id: string) => {
    api.deleteJournal(id).then(() => {
      setData((prev) => ({ ...prev, journalEntries: prev.journalEntries.filter((j) => j.id !== id) }));
    }).catch(console.error);
  }, []);

  const addReminder = useCallback((reminder: Omit<Reminder, "id">) => {
    api.createReminder(reminder.childId, { ...reminder, completed: reminder.completed ? 1 : 0 }).then((res) => {
      setData((prev) => ({ ...prev, reminders: [...prev.reminders, mapReminder(res)] }));
    }).catch(console.error);
  }, []);

  const updateReminder = useCallback((id: string, updates: Partial<Reminder>) => {
    const apiUpdates = { ...updates, completed: updates.completed !== undefined ? (updates.completed ? 1 : 0) : undefined };
    api.updateReminder(id, apiUpdates).then(() => {
      setData((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      }));
    }).catch(console.error);
  }, []);

  const deleteReminder = useCallback((id: string) => {
    api.deleteReminder(id).then(() => {
      setData((prev) => ({ ...prev, reminders: prev.reminders.filter((r) => r.id !== id) }));
    }).catch(console.error);
  }, []);

  const getChildData = useCallback(
    (childId: string) => ({
      child: data.children.find((c) => c.id === childId),
      growthRecords: data.growthRecords
        .filter((r) => r.childId === childId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      schoolReports: data.schoolReports
        .filter((r) => r.childId === childId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      artworks: data.artworks
        .filter((a) => a.childId === childId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      milestones: data.milestones
        .filter((m) => m.childId === childId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      journalEntries: data.journalEntries
        .filter((j) => j.childId === childId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      reminders: data.reminders
        .filter((r) => r.childId === childId)
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    }),
    [data]
  );

  return (
    <DataContext.Provider
      value={{
        data,
        selectedChildId,
        setSelectedChildId,
        addChild,
        updateChild,
        deleteChild,
        addGrowthRecord,
        updateGrowthRecord,
        deleteGrowthRecord,
        addSchoolReport,
        updateSchoolReport,
        deleteSchoolReport,
        addArtwork,
        updateArtwork,
        deleteArtwork,
        addMilestone,
        updateMilestone,
        deleteMilestone,
        addJournalEntry,
        updateJournalEntry,
        deleteJournalEntry,
        addReminder,
        updateReminder,
        deleteReminder,
        getChildData,
        isLoading,
      }}
    >
      {childrenProp}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
