"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { Child, GrowthRecord, SchoolReport, ArtWork, Milestone, KidData } from "./types";
import { api } from "./api";

interface DataContextType {
  data: KidData;
  selectedChildId: string | null;
  setSelectedChildId: (id: string | null) => void;
  addChild: (child: Omit<Child, "id">) => void;
  updateChild: (id: string, updates: Partial<Child>) => void;
  deleteChild: (id: string) => void;
  addGrowthRecord: (record: Omit<GrowthRecord, "id">) => void;
  deleteGrowthRecord: (id: string) => void;
  addSchoolReport: (report: Omit<SchoolReport, "id">) => void;
  deleteSchoolReport: (id: string) => void;
  addArtwork: (artwork: Omit<ArtWork, "id">) => void;
  deleteArtwork: (id: string) => void;
  addMilestone: (milestone: Omit<Milestone, "id">) => void;
  deleteMilestone: (id: string) => void;
  getChildData: (childId: string) => {
    child: Child | undefined;
    growthRecords: GrowthRecord[];
    schoolReports: SchoolReport[];
    artworks: ArtWork[];
    milestones: Milestone[];
  };
  isLoading: boolean;
}

const defaultData: KidData = {
  children: [],
  growthRecords: [],
  schoolReports: [],
  artworks: [],
  milestones: [],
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
  return { id: r.id, childId: r.childId || r.child_id, date: r.date, title: r.title, grade: r.grade, subject: r.subject, teacherNotes: r.teacherNotes || r.teacher_notes, achievements: r.achievements || [] };
}
function mapArt(a: any): ArtWork {
  return { id: a.id, childId: a.childId || a.child_id, date: a.date, title: a.title, description: a.description, imageUrl: a.imageUrl || a.image_url, category: a.category };
}
function mapMilestone(m: any): Milestone {
  return { id: m.id, childId: m.childId || m.child_id, date: m.date, title: m.title, description: m.description, category: m.category, icon: m.icon };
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
        // Load data for all children
        const allGrowth: GrowthRecord[] = [];
        const allSchool: SchoolReport[] = [];
        const allArt: ArtWork[] = [];
        const allMilestones: Milestone[] = [];

        await Promise.allSettled(
          mappedKids.map(async (kid) => {
            const [growth, school, art, miles] = await Promise.allSettled([
              api.getGrowth(kid.id),
              api.getSchool(kid.id),
              api.getArt(kid.id),
              api.getMilestones(kid.id),
            ]);
            if (growth.status === "fulfilled") allGrowth.push(...growth.value.map(mapGrowth));
            if (school.status === "fulfilled") allSchool.push(...school.value.map(mapSchool));
            if (art.status === "fulfilled") allArt.push(...art.value.map(mapArt));
            if (miles.status === "fulfilled") allMilestones.push(...miles.value.map(mapMilestone));
          })
        );

        setData({
          children: mappedKids,
          growthRecords: allGrowth,
          schoolReports: allSchool,
          artworks: allArt,
          milestones: allMilestones,
        });

        if (mappedKids.length > 0) {
          setSelectedChildId(mappedKids[0].id);
        }
      })
      .catch((err) => {
        console.error("Failed to load data from API, falling back to localStorage", err);
        // Fallback to localStorage if backend is down
        const stored = localStorage.getItem("kidditrack-data");
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            setData(parsed);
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
      }));
      setSelectedChildId((prev) => (prev === id ? null : prev));
    }).catch(console.error);
  }, []);

  const addGrowthRecord = useCallback((record: Omit<GrowthRecord, "id">) => {
    api.createGrowth(record.childId, record).then((res) => {
      setData((prev) => ({
        ...prev,
        growthRecords: [...prev.growthRecords, mapGrowth(res)],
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
      setData((prev) => ({
        ...prev,
        schoolReports: [...prev.schoolReports, mapSchool(res)],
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
      setData((prev) => ({
        ...prev,
        artworks: [...prev.artworks, mapArt(res)],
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
      setData((prev) => ({
        ...prev,
        milestones: [...prev.milestones, mapMilestone(res)],
      }));
    }).catch(console.error);
  }, []);

  const deleteMilestone = useCallback((id: string) => {
    api.deleteMilestone(id).then(() => {
      setData((prev) => ({ ...prev, milestones: prev.milestones.filter((m) => m.id !== id) }));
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
        deleteGrowthRecord,
        addSchoolReport,
        deleteSchoolReport,
        addArtwork,
        deleteArtwork,
        addMilestone,
        deleteMilestone,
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
