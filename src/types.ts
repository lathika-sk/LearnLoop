export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'instructor';
  bio?: string;
  skills: string[];
  streak: number;
  lastActiveDate?: string;
  level: number;
  xp: number;
  badges: string[];
  joinedDate: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  creator: string;
  modules: string[];
}

export interface Enrollment {
  courseId: string;
  userId: string;
  progress: number; // 0 to 100
  completedModules: string[];
  enrolledAt: string;
}

export interface StudyMaterial {
  id: string;
  courseId: string;
  title: string;
  description: string;
  fileUrl: string;
  type: 'pdf' | 'video' | 'notes' | 'document';
  uploader: string;
  uploadedAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  courseId?: string; // Optional links to a course
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  courseId: string;
  questions: QuizQuestion[];
  isCustomAI?: boolean;
}

export interface QuizScore {
  quizId: string;
  userId: string;
  score: number; // percentage correct, e.g. 80
  scoreFraction: string; // e.g. "4/5"
  takenAt: string;
}

export interface DiscussionComment {
  id: string;
  postId: string;
  content: string;
  authorName: string;
  authorId: string;
  createdAt: string;
}

export interface DiscussionPost {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorId: string;
  category: string;
  createdAt: string;
  comments: DiscussionComment[];
}

export interface AppNotification {
  id: string;
  title: string;
  content: string;
  type: 'alert' | 'success' | 'info';
  createdAt: string;
  isRead: boolean;
}

export interface RoadmapItem {
  week: string;
  topic: string;
  description: string;
  resources: string[];
}

export interface SkillGapResponse {
  skillsNeeded: string[];
  gapAnalysis: string;
  recommendations: string[];
}

export interface InterviewQuestion {
  id: number;
  question: string;
  tips: string;
}
