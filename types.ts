export enum TaskType {
  LEARN = 'LEARN',
  REVIEW = 'REVIEW',
  PRACTICE = 'PRACTICE',
  BREAK = 'BREAK'
}

export interface StudyTask {
  id: string;
  subject: string;
  topic: string;
  durationMinutes: number;
  type: TaskType;
  description: string;
  isCompleted: boolean;
  difficultyRating?: 'easy' | 'medium' | 'hard'; // Feedback
}

export interface DayPlan {
  date: string;
  tasks: StudyTask[];
  burnoutScore: number; // 0-100, AI estimated
  focusArea: string;
}

export interface UserProfile {
  name: string;
  subjects: string[];
  examDate?: string;
  dailyStudyHours: number;
  weaknesses: string[]; // Tracked over time
}

export type ViewState = 'onboarding' | 'dashboard' | 'session' | 'analytics';

export interface AppState {
  view: ViewState;
  user: UserProfile | null;
  currentPlan: DayPlan | null;
  activeTaskId: string | null;
  history: DayPlan[]; // Past days
}