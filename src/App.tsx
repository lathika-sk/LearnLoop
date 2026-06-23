import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen, Sparkles, CheckSquare, Award, Bot, MessageSquare, Briefcase, Bell,
  LogOut, User, Menu, X, HelpCircle, Activity, Zap, TrendingUp, Calendar, Inbox, CheckCircle
} from "lucide-react";

import { api } from "./api";
import { User as UserType, Course, StudyMaterial, Task, Quiz, QuizScore, DiscussionPost, AppNotification } from "./types";

// Import modules
import AuthScreen from "./components/AuthScreen";
import CourseCatalog from "./components/CourseCatalog";
import StudyAssistant from "./components/StudyAssistant";
import TaskTracker from "./components/TaskTracker";
import QuizModule from "./components/QuizModule";
import DiscussionForum from "./components/DiscussionForum";
import AdvancedModules from "./components/AdvancedModules";

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "courses" | "ai-tutor" | "tasks" | "quizzes" | "discussions" | "career" | "profile">("dashboard");

  // State management
  const [courses, setCourses] = useState<(Course & { enrolled: boolean; progress: number; completedModules: string[] })[]>([]);
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [scores, setScores] = useState<QuizScore[]>([]);
  const [discussions, setDiscussions] = useState<DiscussionPost[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // UI state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileBio, setProfileBio] = useState("");
  const [profileSkills, setProfileSkills] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  // Load app data
  useEffect(() => {
    if (currentUser) {
      syncAllData();
    }
  }, [currentUser]);

  const syncAllData = async () => {
    if (!currentUser) return;
    try {
      const [coursesRes, materialsRes, tasksRes, quizzesRes, scoresRes, discussionsRes, notifRes] = await Promise.all([
        api.getCourses(currentUser.id),
        api.getMaterials(),
        api.getTasks(currentUser.id),
        api.getQuizzes(),
        api.getUserScores(currentUser.id),
        api.getDiscussions(),
        api.getNotifications()
      ]);

      setCourses(coursesRes.courses);
      setMaterials(materialsRes.materials);
      setTasks(tasksRes.tasks);
      setQuizzes(quizzesRes.quizzes);
      setScores(scoresRes.scores);
      setDiscussions(discussionsRes.discussions);
      setNotifications(notifRes.notifications);

      // Pre-fill profile fields
      setProfileBio(currentUser.bio || "");
      setProfileSkills(currentUser.skills.join(", "));
      setProfileName(currentUser.name);
    } catch (error) {
      console.error("Failed to sync app data:", error);
    }
  };

  // Auth Handlers
  const handleLoginSuccess = (user: UserType) => {
    setCurrentUser(user);
    setActiveTab("dashboard");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab("dashboard");
  };

  // API wrappers
  const handleEnroll = async (courseId: string) => {
    if (!currentUser) return;
    try {
      await api.enrollCourse(currentUser.id, courseId);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkComplete = async (courseId: string, moduleName: string) => {
    if (!currentUser) return;
    try {
      await api.completeModule(currentUser.id, courseId, moduleName);
      // Re-fetch user profile to update levels and XP
      const loginRes = await api.login(currentUser.email);
      setCurrentUser(loginRes.user);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUploadMaterial = async (data: Partial<StudyMaterial>) => {
    try {
      await api.uploadMaterial(data);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateCourse = async (data: Partial<Course>) => {
    try {
      await api.createCourse(data);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateTask = async (title: string, dueDate: string, priority: 'low' | 'medium' | 'high', courseId?: string) => {
    if (!currentUser) return;
    try {
      await api.createTask(currentUser.id, title, dueDate, priority, courseId);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleTask = async (taskId: string) => {
    try {
      await api.toggleTask(taskId);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await api.deleteTask(taskId);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmitQuizScore = async (quizId: string, score: number, scoreFraction: string) => {
    if (!currentUser) return;
    try {
      await api.submitQuizScore(quizId, currentUser.id, score, scoreFraction);
      const loginRes = await api.login(currentUser.email);
      setCurrentUser(loginRes.user);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreatePost = async (title: string, content: string, category: string) => {
    if (!currentUser) return;
    try {
      await api.createPost(title, content, currentUser.name, currentUser.id, category);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddComment = async (postId: string, content: string) => {
    if (!currentUser) return;
    try {
      await api.addComment(postId, content, currentUser.name, currentUser.id);
      await syncAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkNotifRead = async (id: string) => {
    try {
      const res = await api.readNotification(id);
      setNotifications(res.notifications);
    } catch (e) {
      console.error(e);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      const skArray = profileSkills.split(",").map(s => s.trim()).filter(s => s.length > 0);
      const res = await api.updateProfile(currentUser.id, {
        name: profileName,
        bio: profileBio,
        skills: skArray
      });
      setCurrentUser(res.user);
      setProfileMessage("Scholar biography & skillsets updated successfully.");
      setTimeout(() => setProfileMessage(null), 4000);
    } catch (error) {
      setProfileMessage("Failed to update profile settings.");
    }
  };

  // Filter Unread Notifications
  const unreadNotifs = notifications.filter(n => !n.isRead);

  if (!currentUser) {
    return (
      <AuthScreen
        onLoginSuccess={handleLoginSuccess}
        apiCallRegister={api.register}
        apiCallLogin={api.login}
      />
    );
  }

  // Dashboard Stats Calculations
  const enrolledCourses = courses.filter(c => c.enrolled);
  const pendingTasks = tasks.filter(t => t.status === "pending");
  const completedGrades = scores.length;
  const xpInCurrentLevel = currentUser.xp % 150;
  const xpNeededForNext = 150 - xpInCurrentLevel;
  const progressPercentToNextLevel = Math.round((xpInCurrentLevel / 150) * 100);

  return (
    <div className="min-h-screen bg-surface flex text-on-surface" id="learnloop-layout-container">
      {/* SIDEBAR NAVIGATION (Desktop) */}
      <aside className="hidden lg:flex flex-col w-60 bg-surface-container-low/60 backdrop-blur-2xl border-r border-white/5 shrink-0 sticky top-0 h-screen justify-between z-30" id="desktop-sidebar">
        <div className="flex-1 flex flex-col pt-6 pb-4 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 mb-8">
            <div className="bg-gradient-to-tr from-primary to-secondary text-surface p-2.5 rounded-2xl shadow-lg border border-white/10">
              <BookOpen className="h-5 w-5 text-surface" />
            </div>
            <div>
              <span className="font-geist font-extrabold text-base tracking-tight text-white">Learn<span className="text-primary-container">Loop</span></span>
              <p className="text-[9px] text-on-surface-variant font-mono font-bold uppercase tracking-widest leading-none mt-1">Luminous Hub</p>
            </div>
          </div>

          {/* Gamified Scholar Card */}
          <div className="mx-4 mb-6 p-4.5 bg-surface-container-high/40 border border-white/5 rounded-3xl space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-primary to-secondary text-surface flex items-center justify-center font-geist font-black text-sm shadow-md border border-white/15">
                L{currentUser.level}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-geist font-bold text-white truncate" id="student-name-sidebar">{currentUser.name}</p>
                <div className="flex items-center gap-1 text-[9px] text-primary font-bold uppercase tracking-wide mt-1">
                  <Zap className="h-3 w-3 text-tertiary animate-pulse" /> {currentUser.streak} Day Streak
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-geist font-semibold uppercase text-on-surface-variant">
                <span>XP: {currentUser.xp} total</span>
                <span className="text-white font-mono">{progressPercentToNextLevel}%</span>
              </div>
              <div className="w-full bg-surface-container-highest/60 rounded-full h-2 overflow-hidden border border-white/5">
                <div className="liquid-progress h-full rounded-full transition-all duration-300" style={{ width: `${progressPercentToNextLevel}%` }} />
              </div>
              <p className="text-[9px] text-on-surface-variant/90 italic font-medium leading-relaxed">
                Need {xpNeededForNext} XP for Level {currentUser.level + 1}
              </p>
            </div>
          </div>

          {/* Nav groups */}
          <nav className="flex-1 px-3 space-y-1">
            {[
              { id: "dashboard", label: "Student Portal", icon: <Activity className="h-4 w-4" /> },
              { id: "courses", label: "Syllabus Catalog", icon: <BookOpen className="h-4 w-4" /> },
              { id: "ai-tutor", label: "AI Study Assistant", icon: <Bot className="h-4 w-4 text-tertiary" /> },
              { id: "tasks", label: "Tasks & Calendar", icon: <CheckSquare className="h-4 w-4" /> },
              { id: "quizzes", label: "Practice Exams", icon: <Award className="h-4 w-4" /> },
              { id: "discussions", label: "Peer Q&A Forums", icon: <MessageSquare className="h-4 w-4" /> },
              { id: "career", label: "AI Career Suite", icon: <Briefcase className="h-4 w-4 text-tertiary" /> },
              { id: "profile", label: "Profile Settings", icon: <User className="h-4 w-4" /> }
            ].map((item) => {
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-geist font-bold uppercase tracking-wide transition-all duration-200 text-left cursor-pointer border ${
                    isSelected
                      ? "bg-secondary-container/30 border-secondary/30 text-white shadow-md shadow-secondary/5"
                      : "border-transparent text-on-surface-variant hover:bg-surface-container-high/40 hover:text-white"
                  }`}
                  id={`sidebar-${item.id}-btn`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout Bottom Zone */}
        <div className="p-4 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-primary to-secondary text-surface flex items-center justify-center font-geist font-black text-xs">
              {currentUser.name.charAt(0)}
            </div>
            <div className="min-w-0 max-w-[120px]">
              <p className="text-xs font-bold text-white truncate leading-tight">{currentUser.name}</p>
              <p className="text-[10px] text-on-surface-variant truncate mt-0.5">{currentUser.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            id="desktop-logout-btn"
            className="text-on-surface-variant hover:text-error hover:bg-error-container/10 p-1.5 rounded-lg transition-all cursor-pointer"
            title="Log Out From LearnLoop"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER & DRAWER CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 bg-surface-container-lowest">
        <header className="bg-surface-container border-b border-white/5 lg:hidden px-4 py-3 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1 px-1.5 text-on-surface hover:text-white bg-surface-container-high/40 rounded-lg border border-white/5 cursor-pointer"
              title="Open Navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-geist font-extrabold text-base tracking-tight text-white">Learn<span className="text-primary-container">Loop</span></span>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-primary/10 text-primary border border-primary/20 text-[10px] font-geist font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
              L{currentUser.level} Scholar
            </span>
            <button onClick={handleLogout} className="text-on-surface-variant hover:text-error p-1.5 rounded-lg cursor-pointer"><LogOut className="h-4.5 w-4.5" /></button>
          </div>
        </header>

        {/* MOBILE SIDEBAR MODAL OVERLAY */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/9 overflow-hidden"
              />
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                className="relative flex-1 flex flex-col max-w-xs w-full bg-surface-container border-r border-white/5 h-full p-5 space-y-6"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <span className="font-geist font-extrabold text-lg text-white">Learn<span className="text-primary-container">Loop</span> Navigation</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="text-on-surface-variant hover:text-white bg-white/5 p-1.5 rounded-lg border border-white/5 cursor-pointer"><X className="h-4.5 w-4.5" /></button>
                </div>

                {/* Mobile Menu Options */}
                <nav className="flex flex-col gap-1.5">
                  {[
                    { id: "dashboard", label: "Student Portal", icon: <Activity className="h-4 w-4" /> },
                    { id: "courses", label: "Syllabus Catalog", icon: <BookOpen className="h-4 w-4" /> },
                    { id: "ai-tutor", label: "AI Study Assistant", icon: <Bot className="h-4 w-4" /> },
                    { id: "tasks", label: "Tasks & Calendar", icon: <CheckSquare className="h-4 w-4" /> },
                    { id: "quizzes", label: "Practice Exams", icon: <Award className="h-4 w-4" /> },
                    { id: "discussions", label: "Discussion Forums", icon: <MessageSquare className="h-4 w-4" /> },
                    { id: "career", label: "AI Career Suite", icon: <Briefcase className="h-4 w-4 text-tertiary" /> },
                    { id: "profile", label: "Profile Settings", icon: <User className="h-4 w-4" /> }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as any);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-geist font-bold uppercase tracking-wider text-left cursor-pointer transition-all border ${
                        activeTab === item.id
                          ? "bg-secondary-container/30 border-secondary/30 text-white shadow-md shadow-secondary/5"
                          : "border-transparent text-on-surface-variant hover:bg-surface-container-high/40 hover:text-white"
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </nav>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* WORKSPACE CONTENT CONTAINER */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-10 py-8 max-w-7xl mx-auto w-full space-y-8 z-10" style={{ contentVisibility: "auto" }}>
          {/* Header Action bar with Unread Notifications Dropdown */}
          <div className="flex justify-between items-center bg-surface-container-low/40 backdrop-blur-md p-5 rounded-3xl border border-white/5 shadow-sm">
            <div>
              <p className="text-[10px] font-geist font-bold text-primary uppercase tracking-widest leading-none">LearnLoop • {activeTab}</p>
              <h1 className="text-xl sm:text-2xl font-geist font-extrabold text-white capitalize mt-2 flex items-center gap-2">
                {activeTab === "ai-tutor" ? (
                  <>
                    <Bot className="h-6 w-6 text-tertiary animate-pulse" /> AI Tutor Chat & Roadmap
                  </>
                ) : activeTab === "career" ? (
                  <>
                    <Briefcase className="h-6 w-6 text-tertiary animate-pulse" /> AI Career Accelerator
                  </>
                ) : activeTab === "discussions" ? (
                  "Peer Discussion Forums"
                ) : (
                  `${activeTab} workspace`
                )}
              </h1>
            </div>

            {/* Notification alert Bell dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="bg-surface-container-high/40 border border-white/5 text-on-surface hover:text-white hover:bg-surface-container-highest/60 p-2.5 rounded-2xl cursor-pointer relative transition-all"
                id="notifications-bell"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4.5 w-4.5 bg-error text-[9px] font-black text-on-primary rounded-full flex items-center justify-center animate-bounce">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-80 bg-surface-container border border-white/10 rounded-3xl shadow-2xl z-50 p-4 space-y-4">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="font-geist font-bold text-white text-xs uppercase tracking-wide">Alert Notifications ({unreadNotifs.length})</span>
                      {unreadNotifs.length > 0 && (
                        <button
                          onClick={() => handleMarkNotifRead("all")}
                          className="text-[10px] font-geist font-bold text-primary hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-center py-6 text-on-surface-variant text-xs italic">No notifications generated.</p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 rounded-2xl border text-xs leading-relaxed transition-all ${
                              n.isRead ? "bg-surface-container-low/30 border-white/5 opacity-55" : "bg-primary-container/10 border-primary-container/20"
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <p className="font-bold text-white leading-tight">{n.title}</p>
                              {!n.isRead && (
                                <button
                                  onClick={() => handleMarkNotifRead(n.id)}
                                  className="text-[9px] font-geist font-bold text-primary hover:underline text-right cursor-pointer"
                                  id={`read-notif-${n.id}`}
                                >
                                  Read
                                </button>
                              )}
                            </div>
                            <p className="text-[11px] text-on-surface-variant mt-1">{n.content}</p>
                            <span className="block text-[9px] text-on-surface-variant/60 text-right mt-1.5">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ACTIVE VIEW CONTENT ROUTER */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              {/* VIEW 1: PORTAL DASHBOARD */}
              {activeTab === "dashboard" && (
                <div className="space-y-8">
                  {/* Bento top grid stat indicators */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="glass-panel p-6 rounded-3xl flex items-center justify-between relative overflow-hidden">
                      <div className="glass-reflection absolute inset-0 pointer-events-none" />
                      <div className="space-y-1.5">
                        <span className="text-on-surface-variant text-[10px] font-geist font-bold uppercase tracking-wider">Active Streak</span>
                        <p className="text-3xl font-geist font-extrabold text-white flex items-center gap-1.5">
                          <Zap className="h-6 w-6 text-tertiary animate-pulse" /> {currentUser.streak} days
                        </p>
                        <p className="text-[10px] text-tertiary font-geist font-bold uppercase tracking-wide">Streak Active</p>
                      </div>
                    </div>
                    <div className="glass-panel p-6 rounded-3xl flex items-center justify-between relative overflow-hidden">
                      <div className="glass-reflection absolute inset-0 pointer-events-none" />
                      <div className="space-y-1.5">
                        <span className="text-on-surface-variant text-[10px] font-geist font-bold uppercase tracking-wider">Enrolled Syllabi</span>
                        <p className="text-3xl font-geist font-extrabold text-white">{enrolledCourses.length}</p>
                        <p className="text-[10px] text-primary font-geist font-bold uppercase tracking-wide">Class paths registered</p>
                      </div>
                    </div>
                    <div className="glass-panel p-6 rounded-3xl flex items-center justify-between relative overflow-hidden">
                      <div className="glass-reflection absolute inset-0 pointer-events-none" />
                      <div className="space-y-1.5">
                        <span className="text-on-surface-variant text-[10px] font-geist font-bold uppercase tracking-wider">Upcoming Tasks</span>
                        <p className="text-3xl font-geist font-extrabold text-error">{pendingTasks.length}</p>
                        <p className="text-[10px] text-error font-geist font-bold uppercase tracking-wide">Pending agendas</p>
                      </div>
                    </div>
                    <div className="glass-panel p-6 rounded-3xl flex items-center justify-between relative overflow-hidden">
                      <div className="glass-reflection absolute inset-0 pointer-events-none" />
                      <div className="space-y-1.5">
                        <span className="text-on-surface-variant text-[10px] font-geist font-bold uppercase tracking-wider">Exams Answered</span>
                        <p className="text-3xl font-geist font-extrabold text-white">{completedGrades}</p>
                        <span className="text-[10px] text-secondary font-geist font-bold uppercase tracking-wide">Archived grades</span>
                      </div>
                    </div>
                  </div>

                  {/* Comprehensive Bento Grid Analytics Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                    {/* STUDY TIME ANALYTICS CHART WITH CUSTOM VISUAL BARS */}
                    <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-4 flex flex-col justify-between h-[360px] relative overflow-hidden">
                      <div className="glass-reflection absolute inset-0 pointer-events-none" />
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <div>
                          <h3 className="font-geist font-extrabold text-white text-sm flex items-center gap-1.5">
                            <TrendingUp className="h-4.5 w-4.5 text-primary animate-pulse" /> Weekly Study Time Analytics
                          </h3>
                          <p className="text-[11px] text-on-surface-variant">Active student logged hours during June 2026</p>
                        </div>
                        <span className="text-[10px] font-geist font-bold text-white bg-primary-container/30 border border-primary/20 px-3 py-1 rounded-full uppercase tracking-wider">Hourly Tracker</span>
                      </div>

                      {/* Visual vertical chart bars */}
                      <div className="grid grid-cols-7 items-end gap-3.5 h-48 pt-6 relative">
                        {[
                          { day: "Mon", hours: 2.5, percent: "35%", color: "bg-primary/40" },
                          { day: "Tue", hours: 4.0, percent: "60%", color: "bg-primary/60" },
                          { day: "Wed", hours: 5.5, percent: "85%", color: "liquid-progress" },
                          { day: "Thu", hours: 1.5, percent: "20%", color: "bg-primary/30" },
                          { day: "Fri", hours: 3.2, percent: "45%", color: "bg-primary/50" },
                          { day: "Sat", hours: 6.0, percent: "95%", color: "bg-gradient-to-t from-primary to-secondary shadow-lg shadow-primary/20" },
                          { day: "Sun", hours: 2.0, percent: "30%", color: "bg-primary/40" }
                        ].map((item, idx) => (
                          <div key={idx} className="flex flex-col items-center gap-2 group h-full justify-end relative">
                            <div className="text-[10px] font-geist font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity bg-surface-container-highest border border-white/10 px-2 py-0.5 rounded-lg absolute -translate-y-8 mb-2 z-20">
                              {item.hours}h
                            </div>
                            <div className={`w-full ${item.color} rounded-t-xl transition-all duration-300 group-hover:brightness-110 cursor-pointer`} style={{ height: item.percent }} />
                            <span className="text-[10px] text-on-surface-variant font-geist font-bold uppercase tracking-wider">{item.day}</span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-white/5 pt-2 flex justify-between text-[11px] text-on-surface-variant font-mono font-bold uppercase">
                        <span>Total: 24.7 Study Hours</span>
                        <span>Avg: 3.5 hrs/day</span>
                      </div>
                    </div>

                    {/* ADVANCED PROGRESS/REWARDS ACHIEVEMENTS COLUMN (Bento Grid Column 3) */}
                    <div className="lg:col-span-1 glass-panel p-6 rounded-3xl space-y-4 flex flex-col justify-between h-[360px] relative overflow-hidden">
                      <div className="glass-reflection absolute inset-0 pointer-events-none" />
                      <div className="border-b border-white/5 pb-2">
                        <h3 className="font-geist font-extrabold text-white text-sm flex items-center gap-1.5">
                          <Award className="h-4.5 w-4.5 text-primary" /> Scholar Achievement Badges
                        </h3>
                        <p className="text-[11px] text-on-surface-variant">Validated milestone rewards</p>
                      </div>

                      <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                        {currentUser.badges.map((badge, idx) => (
                          <div key={idx} className="flex items-center gap-3.5 p-3 border border-white/5 bg-surface-container-low/40 rounded-2xl">
                            <div className="h-9 w-9 rounded-xl bg-surface-container-high border border-white/5 flex items-center justify-center text-base">
                              🎖️
                            </div>
                            <div>
                              <p className="text-xs font-bold text-white leading-tight">{badge}</p>
                              <p className="text-[10px] text-on-surface-variant mt-0.5">Academic progression unlock</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-[9px] text-on-surface-variant/80 uppercase tracking-widest text-center font-bold font-mono">Academic Credential Proof</p>
                    </div>
                  </div>

                  {/* Lower bento: Upcoming tasks list & Course catalogs list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {/* Active class card list */}
                    <div className="glass-panel p-6 rounded-3xl space-y-4 relative overflow-hidden">
                      <div className="glass-reflection absolute inset-0 pointer-events-none" />
                      <h3 className="font-geist font-extrabold text-white text-sm flex items-center justify-between border-b border-white/5 pb-2">
                        <span>My Enrolled Classrooms ({enrolledCourses.length})</span>
                        <button onClick={() => setActiveTab("courses")} className="text-xs font-geist font-bold text-primary hover:underline cursor-pointer">Explore Catalog</button>
                      </h3>

                      {enrolledCourses.length === 0 ? (
                        <div className="py-12 text-center text-on-surface-variant text-xs flex flex-col items-center gap-2">
                          <Inbox className="h-8 w-8 text-on-surface-variant/40" />
                          No classroom tracks enrolled yet.<br />Register for any syllabus to track your checkable progression!
                        </div>
                      ) : (
                        <div className="space-y-4 pt-1">
                          {enrolledCourses.map((c) => (
                            <div key={c.id} className="space-y-2">
                              <div className="flex justify-between items-center text-xs font-semibold">
                                <span className="text-white truncate max-w-[200px]">{c.title}</span>
                                <span className="text-primary font-mono">{c.progress}% Finished</span>
                              </div>
                              <div className="w-full bg-surface-container-highest rounded-full h-2 overflow-hidden border border-white/5">
                                <div className="liquid-progress h-full rounded-full transition-all duration-300" style={{ width: `${c.progress}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Upcoming tasks milestones summary */}
                    <div className="glass-panel p-6 rounded-3xl space-y-4 relative overflow-hidden">
                      <div className="glass-reflection absolute inset-0 pointer-events-none" />
                      <h3 className="font-geist font-extrabold text-white text-sm flex items-center justify-between border-b border-white/5 pb-2">
                        <span>Outstanding Calendar Agendas ({pendingTasks.length})</span>
                        <button onClick={() => setActiveTab("tasks")} className="text-xs font-geist font-bold text-primary hover:underline cursor-pointer">Manage Tasks</button>
                      </h3>

                      {pendingTasks.length === 0 ? (
                        <div className="py-12 text-center text-on-surface-variant text-xs flex flex-col items-center gap-2">
                          <CheckCircle className="h-8 w-8 text-primary/70 animate-bounce" />
                          Excellent! No outstanding tasks or timelines.
                        </div>
                      ) : (
                        <div className="space-y-3 pt-1">
                          {pendingTasks.slice(0, 4).map((t) => (
                            <div key={t.id} className="flex items-center justify-between p-3.5 border border-white/5 rounded-2xl bg-surface-container-low/30 hover:bg-surface-container-low/50 transition-all">
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-white truncate">{t.title}</p>
                                <div className="flex gap-2 text-[9px] font-bold text-on-surface-variant mt-1.5 uppercase items-center">
                                  <span className={`px-2 py-0.5 rounded-full font-geist font-bold ${
                                    t.priority === "high" ? "bg-error/15 text-error border border-error/20" : "bg-surface-container-highest text-on-surface-variant"
                                  }`}>{t.priority}</span>
                                  <span>Due: {t.dueDate}</span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleToggleTask(t.id)}
                                className="text-[10px] font-geist font-bold text-primary hover:underline cursor-pointer"
                              >
                                Mark Done
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW 2: COURSE CATALOG */}
              {activeTab === "courses" && (
                <CourseCatalog
                  user={currentUser}
                  courses={courses}
                  materials={materials}
                  onEnroll={handleEnroll}
                  onMarkComplete={handleMarkComplete}
                  onUploadMaterial={handleUploadMaterial}
                  onCreateCourse={handleCreateCourse}
                />
              )}

              {/* VIEW 3: AI TUTOR INTERACTIVE CHAT */}
              {activeTab === "ai-tutor" && (
                <StudyAssistant
                  courses={courses}
                  apiCallAskAI={api.askAI}
                  apiCallGenerateRoadmap={api.generateRoadmap}
                />
              )}

              {/* VIEW 4: TASK CHECKER */}
              {activeTab === "tasks" && (
                <TaskTracker
                  userId={currentUser.id}
                  tasks={tasks}
                  courses={courses}
                  onCreateTask={handleCreateTask}
                  onToggleTask={handleToggleTask}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {/* VIEW 5: QUIZ MODULE */}
              {activeTab === "quizzes" && (
                <QuizModule
                  userId={currentUser.id}
                  quizzes={quizzes}
                  courses={courses}
                  scores={scores}
                  onSubmitScore={handleSubmitQuizScore}
                  apiCallGenerateAIQuiz={api.generateQuiz}
                />
              )}

              {/* VIEW 6: DISCUSSIONS MODULE */}
              {activeTab === "discussions" && (
                <DiscussionForum
                  user={currentUser}
                  discussions={discussions}
                  onCreatePost={handleCreatePost}
                  onAddComment={handleAddComment}
                />
              )}

              {/* VIEW 7: AI ACCELERATOR CAREER TOOLS */}
              {activeTab === "career" && (
                <AdvancedModules
                  user={currentUser}
                  courses={courses}
                  apiCallBuildResume={api.buildResume}
                  apiCallGetInterviewPrep={api.getInterviewPrep}
                  apiCallCritiqueAnswer={api.critiqueInterviewAnswer}
                  apiCallSkillGap={api.getSkillGapAnalysis}
                />
              )}

              {/* VIEW 8: USER PROFILE WORKSPACE */}
              {activeTab === "profile" && (
                <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 max-w-2xl mx-auto relative overflow-hidden">
                  <div className="glass-reflection absolute inset-0 pointer-events-none" />
                  <div className="border-b border-white/5 pb-4">
                    <h3 className="font-geist font-extrabold text-white text-lg flex items-center gap-2">
                      <User className="h-5 w-5 text-primary" /> Scholar Profile Settings
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-1">Configure your personal biography & skillsets for intelligent resume feedback and specialized AI interview evaluations.</p>
                  </div>

                  {profileMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3.5 text-xs font-semibold rounded-xl bg-primary/10 border border-primary text-white"
                    >
                      {profileMessage}
                    </motion.div>
                  )}

                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant" htmlFor="profile-name">Scholar Full Name</label>
                      <input
                        id="profile-name"
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant" htmlFor="profile-email">Registration Email (ReadOnly)</label>
                      <input
                        id="profile-email"
                        type="text"
                        disabled
                        value={currentUser.email}
                        className="block w-full bg-transparent border-b border-white/10 py-2 text-on-surface-variant/60 text-sm select-all outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant" htmlFor="profile-bio">Personal Academic Bio</label>
                      <textarea
                        id="profile-bio"
                        rows={3}
                        value={profileBio}
                        onChange={(e) => setProfileBio(e.target.value)}
                        placeholder="E.g. Computer Science graduate student with specialties in React architectures."
                        className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant" htmlFor="profile-skills">Experienced Skills (Comma separated)</label>
                      <input
                        id="profile-skills"
                        type="text"
                        value={profileSkills}
                        onChange={(e) => setProfileSkills(e.target.value)}
                        placeholder="HTML, CSS, React, TypeScript, Python"
                        className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                      />
                      <p className="text-[10px] text-on-surface-variant/80 mt-1.5">Separate tags with commas to map target matching filters inside resume gap analytics reports.</p>
                    </div>

                    <div className="pt-4 border-t border-white/5 text-right">
                      <button
                        type="submit"
                        className="bg-gradient-to-r from-primary to-secondary text-surface hover:brightness-110 font-bold text-xs py-2.5 px-6 rounded-xl shadow-md shadow-primary/10 cursor-pointer active:scale-95 transition-all"
                      >
                        Preserve Scholar Profile Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* FIXED FLOATING AI ASSISTANT FAB ("Luma" pattern) */}
      <button
        onClick={() => {
          setActiveTab("ai-tutor");
          // Smooth scroll to top of standard view
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="fixed bottom-10 right-10 w-16 h-16 rounded-full bg-gradient-to-tr from-primary via-primary-container to-tertiary shadow-xl flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95 transition-all duration-300 group z-50 aura-shadow"
        title="Luma AI Assistant FAB"
        id="luma-ai-fab"
      >
        <Bot className="h-7 w-7 text-surface transition-transform duration-500 group-hover:rotate-[12deg] group-hover:scale-110" />
        <span className="absolute -top-1 -right-0.5 w-3.5 h-3.5 bg-tertiary border border-surface rounded-full animate-ping pointer-events-none" />
        <span className="absolute -top-1 -right-0.5 w-3.5 h-3.5 bg-tertiary border border-surface rounded-full pointer-events-none" />
      </button>
    </div>
  );
}
