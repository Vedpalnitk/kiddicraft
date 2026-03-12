export interface Child {
  id: string;
  name: string;
  nickname?: string;
  birthDate: string;
  avatar?: string;
  favoriteColor?: string;
}

export interface GrowthRecord {
  id: string;
  childId: string;
  date: string;
  height: number; // in cm
  weight: number; // in kg
  notes?: string;
}

export interface SchoolReport {
  id: string;
  childId: string;
  date: string;
  title: string;
  grade?: string;
  subject?: string;
  teacherNotes?: string;
  achievements?: string[];
}

export interface ArtWork {
  id: string;
  childId: string;
  date: string;
  title: string;
  description?: string;
  imageUrl?: string;
  category: 'drawing' | 'painting' | 'craft' | 'digital' | 'other';
}

export interface Milestone {
  id: string;
  childId: string;
  date: string;
  title: string;
  description?: string;
  category: 'first' | 'achievement' | 'memory' | 'skill';
  icon?: string;
}

export interface KidData {
  children: Child[];
  growthRecords: GrowthRecord[];
  schoolReports: SchoolReport[];
  artworks: ArtWork[];
  milestones: Milestone[];
}
