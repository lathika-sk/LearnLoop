import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to the disk-based JSON database
const DB_FILE = path.join(process.cwd(), "server-db.json");

// Helper types for server db
interface DBState {
  users: any[];
  courses: any[];
  enrollments: any[];
  materials: any[];
  tasks: any[];
  quizzes: any[];
  scores: any[];
  discussions: any[];
  notifications: any[];
}

// Default Seed Data
const DEFAULT_COURSES = [
  {
    id: "web-dev-101",
    title: "Web Development Essentials",
    description: "Learn Web Development from scratch. Covers HTML, CSS, JavaScript, and building responsive modern single-page apps utilizing React.",
    category: "Computer Science",
    creator: "Prof. Sarah Jenkins",
    modules: [
      "Introduction to HTML5 and Semantics",
      "CSS3 Flexbox, Grid, and Advanced Layouts",
      "ES6 JavaScript & Asynchronous Programming",
      "React Components, State, and Core Hooks",
      "Building and Hosting Full-Stack Single Page Applications"
    ]
  },
  {
    id: "data-science-02",
    title: "Practical Data Science & Analysis",
    description: "Master dataset wrangling, analytics, visualizations, and statistical decision-making using Python, D3.js, Pandas, and charts.",
    category: "Data Analysis",
    creator: "Dr. Alan Turing Jr.",
    modules: [
      "Introduction to Data Cleanliness and Parsing",
      "Numpy & Pandas Fundamentals",
      "Visualizing Data patterns using SVG & D3 charts",
      "Exploratory Data Analysis (EDA)",
      "Introduction to Predictive Regression Models"
    ]
  },
  {
    id: "intro-ai-03",
    title: "Introduction to Artificial Intelligence",
    description: "An intuitive introduction to prompt engineering, large language models, transfer learning, and embedding analytics.",
    category: "Artificial Intelligence",
    creator: "AI Lab Consortium",
    modules: [
      "AI History and Semantic Networks",
      "Understanding Transformers and Tokens",
      "Prompt Engineering Best Practices",
      "Leveraging the Gemini developer API",
      "Ethical Rules & Safety Alignment in AI"
    ]
  }
];

const DEFAULT_MATERIALS = [
  {
    id: "mat-web-1",
    courseId: "web-dev-101",
    title: "Complete CSS Flexbox Reference",
    description: "A printable visual sheet outlining flex-direction, align-items, justify-content, and grid gaps.",
    fileUrl: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/",
    type: "notes",
    uploader: "Prof. Sarah Jenkins",
    uploadedAt: "2026-06-15T09:00:00Z"
  },
  {
    id: "mat-web-2",
    courseId: "web-dev-101",
    title: "React Hooks Lifecycle Video Guide",
    description: "A comprehensive video guide breaking down useEffect dependency arrays and state preservation.",
    fileUrl: "https://react.dev/reference/react",
    type: "video",
    uploader: "Prof. Sarah Jenkins",
    uploadedAt: "2026-06-16T14:30:00Z"
  },
  {
    id: "mat-ds-1",
    courseId: "data-science-02",
    title: "Pandas Cheat Sheet pdf",
    description: "Useful reference for reading CSVs, filtering columns, merging dataframes, and grouping records.",
    fileUrl: "https://pandas.pydata.org/Pandas_Cheat_Sheet.pdf",
    type: "pdf",
    uploader: "Dr. Alan Turing Jr.",
    uploadedAt: "2026-06-12T11:20:00Z"
  }
];

const DEFAULT_QUIZZES = [
  {
    id: "quiz-web-1",
    title: "HTML / CSS Core Review",
    courseId: "web-dev-101",
    questions: [
      {
        question: "Which CSS property is used to align items horizontally inside a flex container with a main axis in the horizontal direction direction?",
        options: ["align-items", "justify-content", "flex-wrap", "content-align"],
        correctAnswerIndex: 1,
        explanation: "justify-content aligns elements horizontally along the main row direction axis, whereas align-items handles the cross vertical axis."
      },
      {
        question: "What is the purpose of semantic HTML tags?",
        options: [
          "To make the text automatically bold",
          "To provide structural meaning to crawlers and screen readers",
          "To inject JavaScript interactivity",
          "To replace CSS stylings altogether"
        ],
        correctAnswerIndex: 1,
        explanation: "Semantic tags like <article>, <section>, and <nav> tell browsers, crawlers, and assistant tools exactly what role the wrapped content serves."
      },
      {
        question: "In what order are the margins applied: margin: 10px 5px 20px 8px;?",
        options: ["Top, Right, Bottom, Left", "Left, Right, Top, Bottom", "Top, Left, Bottom, Right", "Bottom, Left, Top, Right"],
        correctAnswerIndex: 0,
        explanation: "In shorthand properties for margins/paddings, the order starts from the top and wraps clockwise: Top, Right, Bottom, Left."
      }
    ]
  },
  {
    id: "quiz-ds-1",
    title: "Introductory Pandas & Analytics",
    courseId: "data-science-02",
    questions: [
      {
        question: "Which pandas method is used to retrieve the first 5 records of a DataFrame?",
        options: ["df.first(5)", "df.get(5)", "df.head()", "df.intro()"],
        correctAnswerIndex: 2,
        explanation: "df.head() returns the first n (default 5) rows of the dataset to quickly inspect values."
      },
      {
        question: "What is the primary coordinate system used in SVG viewport rendering?",
        options: [
          "Cartesian system with (0,0) in bottom-left corner",
          "Cartesian system with (0,0) in top-left corner",
          "Radial coordinates from the center of the viewport",
          "Polar coordinates in degrees"
        ],
        correctAnswerIndex: 1,
        explanation: "SVG drawing uses positive values extending right (X axis) and down (Y axis) from the top-left corner as (0,0)."
      }
    ]
  }
];

const DEFAULT_DISCUSSIONS = [
  {
    id: "disc-1",
    title: "How can I avoid useEffect loop re-renders?",
    content: "Hi everyone! I am building a project where fetching data sets my local state. Unfortunately, it goes into an infinite loop calling the server hundreds of times. How do I stop it?",
    authorName: "John Doe",
    authorId: "user-default-1",
    category: "React Help",
    createdAt: "2026-06-20T10:15:00Z",
    comments: [
      {
        id: "comm-1",
        postId: "disc-1",
        content: "Make sure you specify a dependency array. If you only want it to run once when the component mounts, use an empty bracket array: useEffect(() => { ... }, []).",
        authorName: "Prof. Sarah Jenkins",
        authorId: "instructor-1",
        createdAt: "2026-06-20T12:00:00Z"
      }
    ]
  },
  {
    id: "disc-2",
    title: "Recommended datasets for beginner Data Science?",
    content: "I'm looking for small, clean datasets to practice pandas grouping, merging, and rendering bar charts. Any recommendations besides the classic Titanic?",
    authorName: "Alice Miller",
    authorId: "user-default-2",
    category: "Resources",
    createdAt: "2026-06-21T08:45:00Z",
    comments: [
      {
        id: "comm-2",
        postId: "disc-2",
        content: "The Iris flower dataset, Wine classification, and World Happiness Reports are great and extremely structured for starting out!",
        authorName: "Dr. Alan Turing Jr.",
        authorId: "instructor-2",
        createdAt: "2026-06-21T10:00:00Z"
      }
    ]
  }
];

const DEFAULT_TASKS = [
  {
    id: "task-1",
    userId: "user-default-1",
    title: "Watch Course Module 1 Video on HTML",
    dueDate: "2026-06-25",
    priority: "high",
    status: "pending",
    courseId: "web-dev-101"
  },
  {
    id: "task-2",
    userId: "user-default-1",
    title: "Attempt Pandas core quiz module",
    dueDate: "2026-06-28",
    priority: "medium",
    status: "pending",
    courseId: "data-science-02"
  },
  {
    id: "task-3",
    userId: "user-default-1",
    title: "Write introductory post in LearnLoop forum",
    dueDate: "2026-06-24",
    priority: "low",
    status: "completed"
  }
];

// Read DB state from file or write defaults
function loadDB(): DBState {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Failed to read DB file. Initializing default state.", error);
  }

  // Initial State if file doesn't exist
  const initialState: DBState = {
    users: [
      {
        id: "user-default-1",
        name: "Lathika S K",
        email: "lathikask26@gmail.com",
        role: "student",
        bio: "Curious student learning responsive web design and AI tool-building.",
        skills: ["HTML", "CSS", "TypeScript"],
        streak: 5,
        lastActiveDate: "2026-06-21",
        level: 2,
        xp: 350,
        badges: ["Day 5 Streak", "Curious Scholar", "HTML Pioneer"],
        joinedDate: "2026-06-10"
      }
    ],
    courses: DEFAULT_COURSES,
    enrollments: [
      {
        userId: "user-default-1",
        courseId: "web-dev-101",
        progress: 40,
        completedModules: ["Introduction to HTML5 and Semantics", "CSS3 Flexbox, Grid, and Advanced Layouts"],
        enrolledAt: "2026-06-11T10:00:00Z"
      }
    ],
    materials: DEFAULT_MATERIALS,
    tasks: DEFAULT_TASKS,
    quizzes: DEFAULT_QUIZZES,
    scores: [
      {
        quizId: "quiz-web-1",
        userId: "user-default-1",
        score: 100,
        scoreFraction: "3/3",
        takenAt: "2026-06-15T15:00:00Z"
      }
    ],
    discussions: DEFAULT_DISCUSSIONS,
    notifications: [
      {
        id: "notif-1",
        title: "Welcome to LearnLoop!",
        content: "Explore dynamic courses, generate AI-powered study material, ask the chatbot, and check tasks.",
        type: "info",
        createdAt: "2026-06-22T08:00:00Z",
        isRead: false
      }
    ]
  };

  saveDB(initialState);
  return initialState;
}

function saveDB(state: DBState) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to DB file:", error);
  }
}

// Lazy Gemini Initialization
let aiInstance: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY" || key.trim() === "") {
      console.warn("GEMINI_API_KEY environment variable is not set. AI features will fallback to offline mock.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiInstance;
}

// REST ENDPOINTS

// 1. Auth Endpoint simulations
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Missing required registration parameters." });
  }

  const db = loadDB();
  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "An account with this email already exists." });
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    role: role || "student",
    bio: `A dedicated LearnLoop ${role || 'student'}.`,
    skills: [],
    streak: 1,
    lastActiveDate: new Date().toISOString().split("T")[0],
    level: 1,
    xp: 0,
    badges: ["First Recruit"],
    joinedDate: new Date().toISOString().split("T")[0]
  };

  db.users.push(newUser);
  saveDB(db);

  res.json({ user: newUser });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const db = loadDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(400).json({ error: "Invalid email or matching password." });
  }

  // Check and increment streak if day changed
  const today = new Date().toISOString().split("T")[0];
  if (user.lastActiveDate && user.lastActiveDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    if (user.lastActiveDate === yesterdayStr) {
      user.streak += 1;
      user.xp += 20; // reward streak progress
      if (user.streak === 5) {
        user.badges.push("Day 5 Streak");
      }
    } else {
      user.streak = 1; // broken streak reset
    }
    user.lastActiveDate = today;
    saveDB(db);
  }

  res.json({ user });
});

app.post("/api/auth/profile", (req, res) => {
  const { userId, bio, skills, name } = req.body;
  const db = loadDB();
  const userIdx = db.users.findIndex(u => u.id === userId);
  if (userIdx === -1) {
    return res.status(404).json({ error: "User profile not found." });
  }

  const current = db.users[userIdx];
  db.users[userIdx] = {
    ...current,
    name: name || current.name,
    bio: bio !== undefined ? bio : current.bio,
    skills: Array.isArray(skills) ? skills : current.skills
  };

  saveDB(db);
  res.json({ user: db.users[userIdx] });
});

// 2. Courses
app.get("/api/courses", (req, res) => {
  const { userId } = req.query;
  const db = loadDB();

  const coursesWithStatus = db.courses.map(course => {
    const enrollment = db.enrollments.find(e => e.courseId === course.id && e.userId === userId);
    return {
      ...course,
      enrolled: !!enrollment,
      progress: enrollment ? enrollment.progress : 0,
      completedModules: enrollment ? enrollment.completedModules : []
    };
  });

  res.json({ courses: coursesWithStatus });
});

app.post("/api/courses/create", (req, res) => {
  const { title, description, category, creator, modules } = req.body;
  if (!title || !description || !category) {
    return res.status(400).json({ error: "Missing course metadata." });
  }

  const db = loadDB();
  const newCourse = {
    id: `course-${Date.now()}`,
    title,
    description,
    category,
    creator: creator || "Guest Instructor",
    modules: Array.isArray(modules) && modules.length > 0 ? modules : ["Module 1: General Introduction"]
  };

  db.courses.push(newCourse);
  saveDB(db);

  res.json({ course: newCourse });
});

app.post("/api/courses/enroll", (req, res) => {
  const { userId, courseId } = req.body;
  if (!userId || !courseId) {
    return res.status(400).json({ error: "User ID and Course ID required." });
  }

  const db = loadDB();
  const alreadyEnrolled = db.enrollments.find(e => e.userId === userId && e.courseId === courseId);
  if (alreadyEnrolled) {
    return res.json({ enrollment: alreadyEnrolled });
  }

  const newEnrollment = {
    userId,
    courseId,
    progress: 0,
    completedModules: [],
    enrolledAt: new Date().toISOString()
  };

  db.enrollments.push(newEnrollment);

  // Trigger task default
  db.tasks.push({
    id: `task-${Date.now()}`,
    userId,
    title: `Begin studying Module 1 of enrolled course`,
    dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    priority: "medium",
    status: "pending",
    courseId: courseId
  });

  db.notifications.push({
    id: `notif-${Date.now()}`,
    title: "Course Enrolled!",
    content: "You successfully registered for a new class. Complete modules to achieve certificates.",
    type: "success",
    createdAt: new Date().toISOString(),
    isRead: false
  });

  saveDB(db);
  res.json({ enrollment: newEnrollment });
});

app.post("/api/courses/update-progress", (req, res) => {
  const { userId, courseId, moduleName } = req.body;
  if (!userId || !courseId || !moduleName) {
    return res.status(400).json({ error: "Missing course progress settings." });
  }

  const db = loadDB();
  const enrollmentIdx = db.enrollments.findIndex(e => e.userId === userId && e.courseId === courseId);
  if (enrollmentIdx === -1) {
    return res.status(404).json({ error: "Enrollment record not found." });
  }

  const course = db.courses.find(c => c.id === courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });

  const enrollment = db.enrollments[enrollmentIdx];
  if (!enrollment.completedModules.includes(moduleName)) {
    enrollment.completedModules.push(moduleName);
  }

  // Calculate percentage
  const totalModules = course.modules.length || 1;
  enrollment.progress = Math.min(Math.round((enrollment.completedModules.length / totalModules) * 100), 100);

  // Award XP for completion
  const userIdx = db.users.findIndex(u => u.id === userId);
  if (userIdx !== -1) {
    db.users[userIdx].xp += 50;
    // Level up system: every 150 XP increases level
    const calculatedLevel = Math.floor(db.users[userIdx].xp / 150) + 1;
    if (calculatedLevel > db.users[userIdx].level) {
      db.users[userIdx].level = calculatedLevel;
      db.notifications.push({
        id: `notif-level-${Date.now()}`,
        title: "Level Up Achievement!",
        content: `Woohoo! You reached Level ${calculatedLevel}! Keep up the incredible studying.`,
        type: "success",
        createdAt: new Date().toISOString(),
        isRead: false
      });
    }
  }

  // Check if fully finished for custom notification
  if (enrollment.progress === 100) {
    db.notifications.push({
      id: `notif-cert-${Date.now()}`,
      title: "Course Graduated Certificate Awarded!",
      content: `Incredible! You completed 100% of the course "${course.title}". Check your profile screen for the credential of graduation.`,
      type: "success",
      createdAt: new Date().toISOString(),
      isRead: false
    });
  }

  db.enrollments[enrollmentIdx] = enrollment;
  saveDB(db);

  res.json({ enrollment });
});

// 3. Discussion Forums
app.get("/api/discussions", (req, res) => {
  const db = loadDB();
  res.json({ discussions: db.discussions });
});

app.post("/api/discussions/create", (req, res) => {
  const { title, content, authorName, authorId, category } = req.body;
  if (!title || !content || !authorId) {
    return res.status(400).json({ error: "Must specify title, content, and author info." });
  }

  const db = loadDB();
  const newPost = {
    id: `disc-${Date.now()}`,
    title,
    content,
    authorName: authorName || "Student LearnLoop",
    authorId,
    category: category || "General Study",
    createdAt: new Date().toISOString(),
    comments: []
  };

  db.discussions.push(newPost);
  saveDB(db);
  res.json({ post: newPost });
});

app.post("/api/discussions/comment", (req, res) => {
  const { postId, content, authorName, authorId } = req.body;
  if (!postId || !content || !authorId) {
    return res.status(400).json({ error: "Missing discussion reply options." });
  }

  const db = loadDB();
  const postIdx = db.discussions.findIndex(p => p.id === postId);
  if (postIdx === -1) {
    return res.status(404).json({ error: "Discussion post not found." });
  }

  const newComment = {
    id: `comm-${Date.now()}`,
    postId,
    content,
    authorName: authorName || "Peer Student",
    authorId,
    createdAt: new Date().toISOString()
  };

  db.discussions[postIdx].comments.push(newComment);
  saveDB(db);
  res.json({ comment: newComment, post: db.discussions[postIdx] });
});

// 4. Tasks and Scheduling
app.get("/api/tasks", (req, res) => {
  const { userId } = req.query;
  const db = loadDB();
  const filtered = db.tasks.filter(t => t.userId === userId);
  res.json({ tasks: filtered });
});

app.post("/api/tasks/create", (req, res) => {
  const { userId, title, dueDate, priority, courseId } = req.body;
  if (!userId || !title) {
    return res.status(400).json({ error: "Missing required tasks parameters." });
  }

  const db = loadDB();
  const newTask = {
    id: `task-${Date.now()}`,
    userId,
    title,
    dueDate: dueDate || new Date().toISOString().split("T")[0],
    priority: priority || "medium",
    status: "pending",
    courseId
  };

  db.tasks.push(newTask);
  saveDB(db);
  res.json({ task: newTask });
});

app.post("/api/tasks/toggle", (req, res) => {
  const { taskId } = req.body;
  const db = loadDB();
  const taskIdx = db.tasks.findIndex(t => t.id === taskId);
  if (taskIdx === -1) {
    return res.status(404).json({ error: "Task not found." });
  }

  const currentStatus = db.tasks[taskIdx].status;
  const newStatus = currentStatus === "completed" ? "pending" : "completed";
  db.tasks[taskIdx].status = newStatus;

  // XP Award for task completion
  if (newStatus === "completed") {
    const userId = db.tasks[taskIdx].userId;
    const userIdx = db.users.findIndex(u => u.id === userId);
    if (userIdx !== -1) {
      db.users[userIdx].xp += 15;
    }
  }

  saveDB(db);
  res.json({ task: db.tasks[taskIdx] });
});

app.post("/api/tasks/delete", (req, res) => {
  const { taskId } = req.body;
  const db = loadDB();
  const beforeLength = db.tasks.length;
  db.tasks = db.tasks.filter(t => t.id !== taskId);
  if (db.tasks.length === beforeLength) {
    return res.status(404).json({ error: "Task id not found." });
  }
  saveDB(db);
  res.json({ success: true });
});

// 5. Materials
app.get("/api/materials", (req, res) => {
  const { courseId } = req.query;
  const db = loadDB();
  const filtered = courseId ? db.materials.filter(m => m.courseId === courseId) : db.materials;
  res.json({ materials: filtered });
});

app.post("/api/materials/upload", (req, res) => {
  const { courseId, title, description, fileUrl, type, uploader } = req.body;
  if (!courseId || !title) {
    return res.status(400).json({ error: "Must specify Course and Resource Title." });
  }

  const db = loadDB();
  const newMaterial = {
    id: `mat-${Date.now()}`,
    courseId,
    title,
    description: description || "Enriched student study resources.",
    fileUrl: fileUrl || "https://react.dev",
    type: type || "notes",
    uploader: uploader || "Student Contributor",
    uploadedAt: new Date().toISOString()
  };

  db.materials.push(newMaterial);
  saveDB(db);
  res.json({ material: newMaterial });
});

// 6. Quizzes
app.get("/api/quizzes", (req, res) => {
  const { courseId } = req.query;
  const db = loadDB();
  const filtered = courseId ? db.quizzes.filter(q => q.courseId === courseId) : db.quizzes;
  res.json({ quizzes: filtered });
});

app.post("/api/quizzes/submit-score", (req, res) => {
  const { quizId, userId, score, scoreFraction } = req.body;
  if (!quizId || !userId) {
    return res.status(400).json({ error: "Quiz entry submit failed." });
  }

  const db = loadDB();
  const newScore = {
    quizId,
    userId,
    score: score || 0,
    scoreFraction: scoreFraction || "0/0",
    takenAt: new Date().toISOString()
  };

  db.scores.push(newScore);

  // Award XP for score
  const userIdx = db.users.findIndex(u => u.id === userId);
  if (userIdx !== -1) {
    db.users[userIdx].xp += Math.round((score || 0) * 0.4); // e.g. 100 score gives 40 XP
    saveDB(db);
  }

  res.json({ score: newScore });
});

app.get("/api/scores", (req, res) => {
  const { userId } = req.query;
  const db = loadDB();
  const filtered = userId ? db.scores.filter(s => s.userId === userId) : db.scores;
  res.json({ scores: filtered });
});

// 7. Notifications
app.get("/api/notifications", (req, res) => {
  const db = loadDB();
  res.json({ notifications: db.notifications });
});

app.post("/api/notifications/read", (req, res) => {
  const { notifId } = req.body;
  const db = loadDB();
  if (notifId === "all") {
    db.notifications.forEach(n => n.isRead = true);
  } else {
    const notif = db.notifications.find(n => n.id === notifId);
    if (notif) notif.isRead = true;
  }
  saveDB(db);
  res.json({ success: true, notifications: db.notifications });
});


// 8. AI ASSISTED ENDPOINTS using Google GenAI SDK

// Chat tutoring route
app.post("/api/ai/ask", async (req, res) => {
  const { question, contextCourseTitle, contextModule } = req.body;
  if (!question) {
    return res.status(400).json({ error: "AI prompt question is required." });
  }

  const ai = getAI();
  if (!ai) {
    // Elegant system fallback
    const offlineAnswers: { [key: string]: string } = {
      "hello": "Hello! I am your offline LearnLoop AI Assistant. To experience dynamic live AI responses tailored perfectly to your courses, please configure your **GEMINI_API_KEY** in the Secrets tab.",
      "streak": "Streaks represent consecutive studying days. Logging in every single day grows your streak, giving XP bonuses and custom student badges!",
      "curriculums": "Try registering for a course, then navigate to your AI Tutor tab to ask complex topic assessments or custom roadmaps."
    };
    const query = question.toLowerCase();
    let ans = `### LearnLoop AI Companion (Offline Mode)

It looks like the \`GEMINI_API_KEY\` variable is not set yet in **Settings > Secrets**.

**Offline Answer:** Hello! To help with your studies, LearnLoop can explain topics, formulate custom step-by-step career guidelines, generate unique mock tests, and perform resume edits once connected.`;

    Object.keys(offlineAnswers).forEach(key => {
      if (query.includes(key)) {
        ans = `### LearnLoop AI Companion (Offline Sample Answer)

${offlineAnswers[key]}

*(Configure GEMINI_API_KEY in secrets to enable online models and live answers!)*`;
      }
    });

    return res.json({ answer: ans });
  }

  try {
    const infoContext = contextCourseTitle 
      ? `The student is currently viewing the course titled "${contextCourseTitle}"${contextModule ? `, studying the module "${contextModule}"` : ""}.`
      : "";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: question,
      config: {
        systemInstruction: `You are LearnLoop's highly supportive smart academic Tutor. ${infoContext} Provide a clear, educational, step-by-step explanation using rich, beautifully styled markdown, code snippets if helpful, and positive guidance.`
      }
    });

    res.json({ answer: response.text });
  } catch (error: any) {
    console.error("Gemini chatbot error:", error);
    res.status(500).json({ error: `AI error: ${error.message || error}` });
  }
});

// Dynamic AI practice quiz generation
app.post("/api/ai/generate-quiz", async (req, res) => {
  const { topic, courseTitle } = req.body;
  if (!topic) return res.status(400).json({ error: "A quiz subject/topic is required." });

  const ai = getAI();
  if (!ai) {
    // Generate static mockup quiz
    const mockQuestions = [
      {
        question: `Practice Question 1: What is the primary focus of "${topic}"?`,
        options: ["Core introductory paradigms", "Unrelated historical facts", "Graphic animations only", "Data structures for memory optimization"],
        correctAnswerIndex: 0,
        explanation: "This covers the fundamental framework aspects of the specified topic."
      },
      {
        question: `Practice Question 2: Which command or concept is vital for "${topic}"?`,
        options: ["Initialization sequences", "Secondary styles", "Continuous telemetry", "Loop iterations"],
        correctAnswerIndex: 0,
        explanation: "Initialization establishes the baseline variables for correct runtime performance."
      }
    ];
    return res.json({
      title: `AI Practice: ${topic}`,
      questions: mockQuestions,
      offline: true
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate a multiple choice assessment quiz with exactly 5 unique questions testing knowledge on: "${topic}" which belongs to the syllabus "${courseTitle || 'General studies'}". Keep it strictly academic.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "An array of 5 quiz questions",
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING, description: "The MCQ question text" },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of exactly 4 plausible choices/options"
              },
              correctAnswerIndex: { type: Type.INTEGER, description: "Index of the correct answer in the options array (0 to 3)" },
              explanation: { type: Type.STRING, description: "Clarification explanation on why this specific choice is correct" }
            },
            required: ["question", "options", "correctAnswerIndex", "explanation"]
          }
        }
      }
    });

    const parsedQuestions = JSON.parse(response.text);
    res.json({
      title: `AI Practice: ${topic}`,
      questions: parsedQuestions
    });
  } catch (error: any) {
    console.error("AI quiz generation error:", error);
    res.status(500).json({ error: `Quiz generator error: ${error.message || error}` });
  }
});

// AI Learning Roadmaps
app.post("/api/ai/generate-roadmap", async (req, res) => {
  const { targetSubject } = req.body;
  if (!targetSubject) return res.status(400).json({ error: "Goal subject and topic description is required." });

  const ai = getAI();
  if (!ai) {
    // Offline simulated roadmap
    const sampleRoadmap = [
      { week: "Week 1", topic: `Core Basics of ${targetSubject}`, description: "Understand vocabulary, key components, and establish environments.", resources: ["Official documentation", "First-step tutorials"] },
      { week: "Week 2", topic: `Intermediate Concepts`, description: "Master layouts, simple project files, and debug execution logs.", resources: ["Code examples", "LearnLoop discussion forms"] },
      { week: "Week 3", topic: `Advanced Integration & Deployments`, description: "Connect systems, resolve edge cases, and run unit tests.", resources: ["Full-scale projects", "Interactive assessments"] }
    ];
    return res.json({ roadmap: sampleRoadmap, offline: true });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Create a step-by-step weekly learning roadmap to master the subject: "${targetSubject}". Structure it as a 4-week agenda.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              week: { type: Type.STRING, description: "e.g., 'Week 1', 'Week 2'" },
              topic: { type: Type.STRING, description: "Broad heading of focus" },
              description: { type: Type.STRING, description: "What the student learns in detail" },
              resources: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Recommended reading list, exercises, or links"
              }
            },
            required: ["week", "topic", "description", "resources"]
          }
        }
      }
    });

    res.json({ roadmap: JSON.parse(response.text) });
  } catch (error: any) {
    console.error("Roadmap generation error:", error);
    res.status(500).json({ error: `Roadmap error: ${error.message || error}` });
  }
});

// Resume Builder based on skills and courses
app.post("/api/ai/resume-builder", async (req, res) => {
  const { studentName, studentEmail, courses, skills } = req.body;

  const ai = getAI();
  if (!ai) {
    return res.json({
      resumeMarkdown: `### ${studentName || 'Student Name'}
Email: ${studentEmail || 'student@learnloop.com'}
Website: LearnLoop Platform portfolio

#### SPECIALTY PROFILE
*Dedicated student focusing on academic excellence, skills acquisitions, and task milestones.*

#### CERTIFIED SKILLS
${(skills && skills.length) ? skills.map((s: string) => `• ${s}`).join("\n") : "• Professional student methodologies\n• Academic research"}

#### COMPLETED STUDY CURRICULUMS
${(courses && courses.length) ? courses.map((c: any) => `• **${c.title}** \\- Completed course. Module focuses: ${c.completedModules?.join(", ") || "All Modules"}`).join("\n") : "• Platform General Courses"}

*(Integrate GEMINI_API_KEY in secrets to unlock beautiful AI resume summaries!)*`
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate a beautiful professional resume for a student.
Name: ${studentName || "LearnLoop Scholar"}
Email: ${studentEmail || "student@learnloop.com"}
Finished Classes: ${JSON.stringify(courses || [])}
Current user skills: ${JSON.stringify(skills || [])}

Create a sectioned, clean Markdown resume containing Summary, Core technical strengths, Project simulations based on finished coursework, Education, and Certifications. Keep it professional, and use bullet points. Make it directly copyable.`
    });

    res.json({ resumeMarkdown: response.text });
  } catch (error: any) {
    console.error("Resume builder error:", error);
    res.status(500).json({ error: `Resume Error: ${error.message}` });
  }
});

// Interview Prep Module
app.post("/api/ai/interview-prep", async (req, res) => {
  const { topic } = req.body;
  if (!topic) return res.status(400).json({ error: "Missing interview preparation role topic." });

  const ai = getAI();
  if (!ai) {
    const mockPrep = [
      { id: 1, question: `Can you describe your project experiences with "${topic}"?`, tips: "Talk about any concrete class project, CSS design layouts, or data analysis models that you completed in LearnLoop." },
      { id: 2, question: `How do you handle debugging unexpected error codes?`, tips: "Explain your process of finding syntax mistakes and using diagnostic console logs incrementally." }
    ];
    return res.json({ questions: mockPrep, offline: true });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Act as a hiring manager. Generate exactly 3 relevant interview questions testing professional skill on: "${topic}" with specific diagnostic advisor tips detailing how to answer to impress interviewer.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              question: { type: Type.STRING },
              tips: { type: Type.STRING }
            },
            required: ["id", "question", "tips"]
          }
        }
      }
    });

    res.json({ questions: JSON.parse(response.text) });
  } catch (error: any) {
    console.error("Interview prep error:", error);
    res.status(500).json({ error: `Interview error: ${error.message}` });
  }
});

// Interview response critique review
app.post("/api/ai/interview-critique", async (req, res) => {
  const { question, answer } = req.body;
  if (!question || !answer) return res.status(400).json({ error: "Question and answer are required for feedback." });

  const ai = getAI();
  if (!ai) {
    return res.json({ feedback: "Good effort! Practice articulating technical definitions. Set up GEMINI_API_KEY for deep specific AI feedback." });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Critique this student answer to the following interview question.
Question: "${question}"
Student's Answer: "${answer}"

Provide helpful, reassuring feedback including score (0-100), strength critiques, and an improved suggested rewording. Formulate in markdown.`,
    });

    res.json({ feedback: response.text });
  } catch (error: any) {
    res.status(500).json({ error: `Critique error: ${error.message}` });
  }
});

// Skill Gap Analysis & Career planner
app.post("/api/ai/skill-gap", async (req, res) => {
  const { targetCareer, currentSkills, completedCourses } = req.body;
  if (!targetCareer) return res.status(400).json({ error: "A career target (e.g. Frontend developer) is required." });

  const ai = getAI();
  if (!ai) {
    return res.json({
      skillsNeeded: ["Advanced APIs", "Scalable System Architectures", "Modern Bundling Toolkits"],
      gapAnalysis: `Offline mock analysis: Looking to become a ${targetCareer}! You possess primary basics. To fulfill market requirements, you should pick up advanced state handling (Redux/Context), backend APIs, and database migrations.`,
      recommendations: [
        "Take LearnLoop Introduction to Artificial Intelligence to enhance prompt skills.",
        "Practice building responsive single page code designs incrementally.",
        "Build full scale full-stack database schemas once connected."
      ]
    });
  }

  try {
    const coursesString = (completedCourses || []).map((c: any) => c.title).join(", ");
    const skillsString = (currentSkills || []).join(", ");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Analyze skills mismatch for a student wanting to transition into: ${targetCareer}.
Completed curricula: [${coursesString}]
Current knowledge: [${skillsString}]`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            skillsNeeded: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of exactly 3-4 major missing technical skills needed for this career."
            },
            gapAnalysis: {
              type: Type.STRING,
              description: "Reassuring yet detailed analysis of what they are missing and where they stand."
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 concrete actionable projects or study guides they should do next."
            }
          },
          required: ["skillsNeeded", "gapAnalysis", "recommendations"]
        }
      }
    });

    res.json(JSON.parse(response.text));
  } catch (error: any) {
    console.error("Skill Gap error:", error);
    res.status(500).json({ error: `Skill Gap Error: ${error.message}` });
  }
});

// VITE MIDDLEWARE SETUP for Development & Production Build execution as per react-setup rules
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html for SPA router on unmatched paths
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[LearnLoop] server started at http://0.0.0.0:${PORT}`);
  });
}

startServer();
