import { User, Course, Task, StudyMaterial, Quiz, QuizQuestion, QuizScore, DiscussionPost, AppNotification, RoadmapItem, SkillGapResponse, InterviewQuestion } from "./types";

const BASE_URL = "";

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {})
    }
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth
  register: (name: string, email: string, role: string) => 
    fetchJson<{ user: User }>(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      body: JSON.stringify({ name, email, password: "password", role }) // default password for mock auth
    }),

  login: (email: string) =>
    fetchJson<{ user: User }>(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email, password: "password" })
    }),

  updateProfile: (userId: string, data: { name?: string; bio?: string; skills?: string[] }) =>
    fetchJson<{ user: User }>(`${BASE_URL}/api/auth/profile`, {
      method: "POST",
      body: JSON.stringify({ userId, ...data })
    }),

  // Course Management
  getCourses: (userId?: string) =>
    fetchJson<{ courses: (Course & { enrolled: boolean; progress: number; completedModules: string[] })[] }>(
      `${BASE_URL}/api/courses?userId=${userId || ""}`
    ),

  createCourse: (data: Partial<Course>) =>
    fetchJson<{ course: Course }>(`${BASE_URL}/api/courses/create`, {
      method: "POST",
      body: JSON.stringify(data)
    }),

  enrollCourse: (userId: string, courseId: string) =>
    fetchJson<{ enrollment: any }>(`${BASE_URL}/api/courses/enroll`, {
      method: "POST",
      body: JSON.stringify({ userId, courseId })
    }),

  completeModule: (userId: string, courseId: string, moduleName: string) =>
    fetchJson<{ enrollment: any }>(`${BASE_URL}/api/courses/update-progress`, {
      method: "POST",
      body: JSON.stringify({ userId, courseId, moduleName })
    }),

  // Materials
  getMaterials: (courseId?: string) =>
    fetchJson<{ materials: StudyMaterial[] }>(
      `${BASE_URL}/api/materials${courseId ? `?courseId=${courseId}` : ""}`
    ),

  uploadMaterial: (data: Partial<StudyMaterial>) =>
    fetchJson<{ material: StudyMaterial }>(`${BASE_URL}/api/materials/upload`, {
      method: "POST",
      body: JSON.stringify(data)
    }),

  // Tasks
  getTasks: (userId: string) =>
    fetchJson<{ tasks: Task[] }>(`${BASE_URL}/api/tasks?userId=${userId}`),

  createTask: (userId: string, title: string, dueDate: string, priority: 'low' | 'medium' | 'high', courseId?: string) =>
    fetchJson<{ task: Task }>(`${BASE_URL}/api/tasks/create`, {
      method: "POST",
      body: JSON.stringify({ userId, title, dueDate, priority, courseId })
    }),

  toggleTask: (taskId: string) =>
    fetchJson<{ task: Task }>(`${BASE_URL}/api/tasks/toggle`, {
      method: "POST",
      body: JSON.stringify({ taskId })
    }),

  deleteTask: (taskId: string) =>
    fetchJson<{ success: boolean }>(`${BASE_URL}/api/tasks/delete`, {
      method: "POST",
      body: JSON.stringify({ taskId })
    }),

  // Quizzes & Scores
  getQuizzes: (courseId?: string) =>
    fetchJson<{ quizzes: Quiz[] }>(`${BASE_URL}/api/quizzes${courseId ? `?courseId=${courseId}` : ""}`),

  submitQuizScore: (quizId: string, userId: string, score: number, scoreFraction: string) =>
    fetchJson<{ score: QuizScore }>(`${BASE_URL}/api/quizzes/submit-score`, {
      method: "POST",
      body: JSON.stringify({ quizId, userId, score, scoreFraction })
    }),

  getUserScores: (userId: string) =>
    fetchJson<{ scores: QuizScore[] }>(`${BASE_URL}/api/scores?userId=${userId}`),

  // Discussions Forum
  getDiscussions: () =>
    fetchJson<{ discussions: DiscussionPost[] }>(`${BASE_URL}/api/discussions`),

  createPost: (title: string, content: string, authorName: string, authorId: string, category: string) =>
    fetchJson<{ post: DiscussionPost }>(`${BASE_URL}/api/discussions/create`, {
      method: "POST",
      body: JSON.stringify({ title, content, authorName, authorId, category })
    }),

  addComment: (postId: string, content: string, authorName: string, authorId: string) =>
    fetchJson<{ comment: any; post: DiscussionPost }>(`${BASE_URL}/api/discussions/comment`, {
      method: "POST",
      body: JSON.stringify({ postId, content, authorName, authorId })
    }),

  // Notifications
  getNotifications: () =>
    fetchJson<{ notifications: AppNotification[] }>(`${BASE_URL}/api/notifications`),

  readNotification: (notifId: string) =>
    fetchJson<{ success: boolean; notifications: AppNotification[] }>(`${BASE_URL}/api/notifications/read`, {
      method: "POST",
      body: JSON.stringify({ notifId })
    }),

  // AI-Powered Actions (Gemini SDK Integrations)
  askAI: (question: string, contextCourseTitle?: string, contextModule?: string) =>
    fetchJson<{ answer: string }>(`${BASE_URL}/api/ai/ask`, {
      method: "POST",
      body: JSON.stringify({ question, contextCourseTitle, contextModule })
    }),

  generateRoadmap: (targetSubject: string) =>
    fetchJson<{ roadmap: RoadmapItem[]; offline?: boolean }>(`${BASE_URL}/api/ai/generate-roadmap`, {
      method: "POST",
      body: JSON.stringify({ targetSubject })
    }),

  generateQuiz: (topic: string, courseTitle?: string) =>
    fetchJson<{ title: string; questions: QuizQuestion[]; offline?: boolean }>(`${BASE_URL}/api/ai/generate-quiz`, {
      method: "POST",
      body: JSON.stringify({ topic, courseTitle })
    }),

  buildResume: (studentName: string, studentEmail: string, courses: any[], skills: string[]) =>
    fetchJson<{ resumeMarkdown: string }>(`${BASE_URL}/api/ai/resume-builder`, {
      method: "POST",
      body: JSON.stringify({ studentName, studentEmail, courses, skills })
    }),

  getInterviewPrep: (topic: string) =>
    fetchJson<{ questions: InterviewQuestion[]; offline?: boolean }>(`${BASE_URL}/api/ai/interview-prep`, {
      method: "POST",
      body: JSON.stringify({ topic })
    }),

  critiqueInterviewAnswer: (question: string, answer: string) =>
    fetchJson<{ feedback: string }>(`${BASE_URL}/api/ai/interview-critique`, {
      method: "POST",
      body: JSON.stringify({ question, answer })
    }),

  getSkillGapAnalysis: (targetCareer: string, currentSkills: string[], completedCourses: any[]) =>
    fetchJson<SkillGapResponse>(`${BASE_URL}/api/ai/skill-gap`, {
      method: "POST",
      body: JSON.stringify({ targetCareer, currentSkills, completedCourses })
    })
};
