import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar as CalendarIcon, CheckSquare, ListTodo, Plus, Trash, AlertTriangle, Clock,
  CalendarDays, Filter, ChevronLeft, ChevronRight, CheckCircle2, Circle
} from "lucide-react";
import { Task, Course } from "../types";

interface TaskTrackerProps {
  userId: string;
  tasks: Task[];
  courses: Course[];
  onCreateTask: (title: string, dueDate: string, priority: 'low' | 'medium' | 'high', courseId?: string) => Promise<void>;
  onToggleTask: (taskId: string) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}

export default function TaskTracker({
  userId,
  tasks,
  courses,
  onCreateTask,
  onToggleTask,
  onDeleteTask
}: TaskTrackerProps) {
  // Filters state
  const [priorityFilter, setPriorityFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);

  // New task builder state
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("2026-06-15"); // Preset June 2026 middle date
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>("medium");
  const [courseId, setCourseId] = useState("");

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreateTask(title, dueDate, priority, courseId || undefined);
    setTitle("");
    setCourseId("");
  };

  const filteredTasks = tasks.filter(t => {
    const matchesPriority = priorityFilter === "All" || t.priority === priorityFilter.toLowerCase();
    const matchesStatus = statusFilter === "All" ||
                          (statusFilter === "Completed" && t.status === "completed") ||
                          (statusFilter === "Pending" && t.status === "pending");
    const matchesCalendar = !selectedCalendarDate || t.dueDate === selectedCalendarDate;
    return matchesPriority && matchesStatus && matchesCalendar;
  });

  // Calendar View helpers (simulating June 2026 calendar matrix)
  const currentYear = 2026;
  const currentMonthIdx = 5; // June (0-indexed)
  const monthName = "June 2026";

  const daysInJune = 30;
  const daysArray = Array.from({ length: daysInJune }, (_, i) => i + 1);

  // June 1, 2026 is a Monday. Sunday-start calendars insert 1 empty slot for Sunday.
  const blankDays = [null];
  const calendarSlots = [...blankDays, ...daysArray];

  const getFullDateString = (day: number) => {
    const paddedDay = day < 10 ? `0${day}` : `${day}`;
    return `${currentYear}-06-${paddedDay}`;
  };

  const getDayTasks = (day: number) => {
    const dateStr = getFullDateString(day);
    return tasks.filter(t => t.dueDate === dateStr);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TASK CREATOR & LIST VIEW */}
        <div className="lg:col-span-2 space-y-6">
          {/* New Task Creator Form Card */}
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
            <div className="glass-reflection absolute inset-0 pointer-events-none" />
            <h3 className="text-sm font-geist font-bold text-white flex items-center gap-2 border-b border-white/5 pb-3">
              <CheckSquare className="h-5 w-5 text-primary" /> Establish Study Milestone & Agenda
            </h3>

            <form onSubmit={handleCreateTask} className="space-y-5 pt-3 z-10 relative">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Task Heading / Description</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="E.g. Study syllabus PDF Chapter 3 and review test quizzes"
                    className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3.5 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Target Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="block w-full bg-surface-container border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-tertiary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Priority Rating</label>
                  <div className="grid grid-cols-3 gap-2 mt-0.5">
                    {(['low', 'medium', 'high'] as const).map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`py-1.5 px-2.5 border text-xs font-geist font-bold rounded-xl capitalize transition-all cursor-pointer ${
                          priority === p
                            ? p === 'high'
                              ? "bg-error-container/20 border-error text-error shadow-md"
                              : p === 'medium'
                                ? "bg-secondary-container/30 border-secondary text-secondary shadow-md"
                                : "bg-primary-container/20 border-primary text-primary shadow-md"
                            : "bg-surface-container-high/30 border-white/5 text-on-surface-variant hover:bg-surface-container-high/50 hover:text-white"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Affiliated Syllabus Classroom (Optional)</label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="block w-full bg-surface-container border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-tertiary"
                  >
                    <option value="" className="bg-surface-container-high text-white">No Course Affiliation (General Academic Goal)</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id} className="bg-surface-container-high text-white">Syllabus: {c.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-right">
                <button
                  type="submit"
                  id="submit-create-task-btn"
                  className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold uppercase tracking-wider text-xs py-2.5 px-5 rounded-xl transition-all shadow-md shadow-primary/10 cursor-pointer hover:brightness-110 active:scale-95"
                >
                  Append Task to Agenda
                </button>
              </div>
            </form>
          </div>

          {/* Filtering Zone and Actual Interactive Lists */}
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
            <div className="glass-reflection absolute inset-0 pointer-events-none" />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4 z-10 relative">
              <h4 className="font-geist font-bold text-white text-xs flex items-center gap-1.5 uppercase tracking-wider">
                <ListTodo className="h-4.5 w-4.5 text-primary" /> Active Milestone Checklist ({filteredTasks.length})
              </h4>

              {/* Filtering clickers */}
              <div className="flex flex-wrap gap-2 items-center text-xs">
                <div className="flex bg-surface-container-low/80 border border-white/5 p-1 rounded-xl">
                  {["All", "Pending", "Completed"].map(status => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                        statusFilter === status
                          ? "bg-secondary-container/40 border border-secondary/30 text-white"
                          : "text-on-surface-variant hover:text-white"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="flex bg-surface-container-low/80 border border-white/5 p-1 rounded-xl">
                  {["All", "High", "Medium", "Low"].map(pri => (
                    <button
                      key={pri}
                      onClick={() => setPriorityFilter(pri)}
                      className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                        priorityFilter === pri
                          ? "bg-secondary-container/40 border border-secondary/30 text-white"
                          : "text-on-surface-variant hover:text-white"
                      }`}
                    >
                      {pri}
                    </button>
                  ))}
                </div>

                {selectedCalendarDate && (
                  <button
                    onClick={() => setSelectedCalendarDate(null)}
                    className="font-geist font-bold uppercase text-[10px] bg-error/10 border border-error/20 px-3 py-1.5 rounded-xl text-error hover:bg-error/20 transition-all cursor-pointer"
                  >
                    Clear Day Filter ✕
                  </button>
                )}
              </div>
            </div>

            {/* List representation */}
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 pt-1.5 z-10 relative">
              {filteredTasks.length === 0 ? (
                <div className="py-16 text-center text-on-surface-variant text-xs flex flex-col items-center gap-2.5">
                  <Clock className="h-8 w-8 text-on-surface-variant/40 animate-pulse" />
                  <span>No outstanding task milestones matched criteria.<br />Adjust your filters or tap calendar cells to query the tasks list.</span>
                </div>
              ) : (
                <AnimatePresence>
                  {filteredTasks.map((t) => {
                    const isCompleted = t.status === "completed";
                    const hasSyllabus = courses.find(c => c.id === t.courseId);

                    return (
                      <motion.div
                        key={t.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={`p-4 border rounded-2xl flex items-center justify-between gap-4 transition-all ${
                          isCompleted
                            ? "bg-primary-container/5 border-primary/20 opacity-70"
                            : "bg-surface-container-low/30 border-white/5 hover:border-white/10"
                        }`}
                      >
                        <div className="flex gap-3.5 items-start flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => onToggleTask(t.id)}
                            className="mt-0.5 cursor-pointer flex-shrink-0"
                            id={`task-toggle-${t.id}`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="h-5 w-5 text-primary" />
                            ) : (
                              <Circle className="h-5 w-5 text-on-surface-variant hover:text-primary transition-colors" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <p className={`text-sm font-semibold truncate ${
                              isCompleted ? "text-on-surface-variant line-through" : "text-white"
                            }`}>
                              {t.title}
                            </p>

                            <div className="mt-2.5 flex flex-wrap gap-2.5 items-center text-[10px] uppercase font-geist font-bold text-on-surface-variant">
                              <span className={`px-2 py-0.5 rounded-full ${
                                t.priority === "high"
                                  ? "bg-error/15 text-error border border-error/20"
                                  : t.priority === "medium"
                                    ? "bg-secondary-container/20 border border-secondary text-secondary"
                                    : "bg-primary-container/10 border border-primary text-primary"
                              }`}>
                                {t.priority}
                              </span>
                              <span>Due {t.dueDate}</span>
                              {hasSyllabus && (
                                <span className="bg-surface-container-high border border-white/5 px-2 py-0.5 rounded-md max-w-[150px] truncate">
                                  Syllabus: {hasSyllabus.title}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => onDeleteTask(t.id)}
                          className="text-on-surface-variant hover:text-error hover:bg-error/10 p-1.5 rounded-xl transition-all cursor-pointer"
                          title="Delete Milestone"
                          id={`task-delete-${t.id}`}
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>


        {/* CALENDAR AGENDA GRID SIDEBAR */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
            <div className="glass-reflection absolute inset-0 pointer-events-none" />
            <div className="flex items-center gap-2 border-b border-white/5 pb-3 z-10 relative">
              <CalendarDays className="h-5 w-5 text-primary" />
              <div>
                <h3 className="font-geist font-bold text-white text-sm">Interactive Study Calendar</h3>
                <p className="text-[10px] text-tertiary uppercase font-mono font-bold mt-0.5">{monthName}</p>
              </div>
            </div>

            <p className="text-xs text-on-surface-variant leading-relaxed z-10 relative pt-1">
              Select highlighted dates to view specific agendas, or click empty slots to quick-assign item milestones.
            </p>

            {/* Calendar Days Matrix Header */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-geist font-bold text-on-surface-variant uppercase tracking-wider pt-2.5 z-10 relative">
              <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
            </div>

            {/* Calendar Rows */}
            <div className="grid grid-cols-7 gap-1.5 text-center z-10 relative">
              {calendarSlots.map((day, idx) => {
                if (day === null) {
                  return <div key={idx} className="h-9" />;
                }

                const dayTasks = getDayTasks(day);
                const fullDateStr = getFullDateString(day);
                const isSelected = selectedCalendarDate === fullDateStr;

                const hasHigh = dayTasks.some(t => t.priority === "high" && t.status === "pending");
                const hasPending = dayTasks.some(t => t.status === "pending");

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (dayTasks.length > 0) {
                        setSelectedCalendarDate(isSelected ? null : fullDateStr);
                      } else {
                        setSelectedCalendarDate(null);
                        setDueDate(fullDateStr); // auto set task creator due date
                      }
                    }}
                    className={`h-9 font-geist font-bold text-xs rounded-xl transition-all flex flex-col justify-between p-1.5 cursor-pointer relative border ${
                      isSelected
                        ? "bg-gradient-to-tr from-primary to-secondary text-surface border-transparent font-black shadow-md shadow-primary/20"
                        : dayTasks.length > 0
                          ? "bg-primary-container/20 border-primary text-white hover:bg-primary-container/30"
                          : "text-on-surface-variant bg-surface-container border-white/5 hover:bg-surface-container-high/40 hover:text-white"
                    }`}
                  >
                    <span>{day}</span>
                    {dayTasks.length > 0 && !isSelected && (
                      <div className="flex justify-center gap-0.5 mt-auto">
                        <span className={`h-1.5 w-1.5 rounded-full ${hasHigh ? "bg-error animate-pulse" : "bg-primary"}`} />
                        {dayTasks.length > 1 && <span className="h-1.5 w-1.5 rounded-full bg-secondary" />}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Priority Guidelines */}
            <div className="border-t border-white/5 pt-4.5 flex flex-wrap gap-3.5 text-[10px] justify-between text-on-surface-variant font-geist font-bold uppercase z-10 relative">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" /> Active Tasks</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-error" /> Critical Goal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
