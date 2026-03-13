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
  percentile?: number;
  subject?: string;
  teacherNotes?: string;
  achievements?: string[];
  documentUrl?: string;
  documentName?: string;
  folder?: string;
}

export interface ArtWork {
  id: string;
  childId: string;
  date: string;
  title: string;
  description?: string;
  imageUrl?: string;
  category: 'drawing' | 'painting' | 'craft' | 'digital' | 'other';
  folder?: string;
}

export interface Milestone {
  id: string;
  childId: string;
  date: string;
  title: string;
  description?: string;
  category: 'first' | 'achievement' | 'memory' | 'skill';
  icon?: string;
  folder?: string;
}

export interface JournalEntry {
  id: string;
  childId: string;
  date: string;
  title: string;
  content?: string;
  mood?: 'happy' | 'sad' | 'excited' | 'tired' | 'silly';
  folder?: string;
}

export interface Reminder {
  id: string;
  childId: string;
  title: string;
  description?: string;
  dueDate: string;
  category?: 'vaccination' | 'school_event' | 'birthday' | 'doctor' | 'other';
  completed: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface KidData {
  children: Child[];
  growthRecords: GrowthRecord[];
  schoolReports: SchoolReport[];
  artworks: ArtWork[];
  milestones: Milestone[];
  journalEntries: JournalEntry[];
  reminders: Reminder[];
}
