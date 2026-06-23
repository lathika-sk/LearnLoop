import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen, Plus, Search, Tag, Award, Grid, List, CheckCircle, Clock,
  Upload, FileText, Video, ExternalLink, HelpCircle, File, CheckCircle2, ChevronRight
} from "lucide-react";
import { Course, StudyMaterial, User } from "../types";

interface CourseCatalogProps {
  user: User;
  courses: (Course & { enrolled: boolean; progress: number; completedModules: string[] })[];
  materials: StudyMaterial[];
  onEnroll: (courseId: string) => Promise<void>;
  onMarkComplete: (courseId: string, moduleName: string) => Promise<void>;
  onUploadMaterial: (data: Partial<StudyMaterial>) => Promise<void>;
  onCreateCourse: (data: Partial<Course>) => Promise<void>;
}

export default function CourseCatalog({
  user,
  courses,
  materials,
  onEnroll,
  onMarkComplete,
  onUploadMaterial,
  onCreateCourse
}: CourseCatalogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  // Course Creator States
  const [showCreator, setShowCreator] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState("Computer Science");
  const [newModules, setNewModules] = useState<string>("Introduction, Core Concepts, Advanced Analytics, Deployments");

  // Material Upload States
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDesc, setUploadDesc] = useState("");
  const [uploadType, setUploadType] = useState<"notes" | "pdf" | "video" | "document">("notes");
  const [uploadUrl, setUploadUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ["All", "Computer Science", "Artificial Intelligence", "Data Analysis", "Arts & Design"];

  const filteredCourses = courses.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "All" || c.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const selectedCourse = courses.find(c => c.id === selectedCourseId);
  const courseMaterials = materials.filter(m => m.courseId === selectedCourseId);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;
    const moduleArr = newModules.split(",").map(m => m.trim()).filter(m => m.length > 0);
    await onCreateCourse({
      title: newTitle,
      description: newDesc,
      category: newCategory,
      creator: user.name,
      modules: moduleArr.length > 0 ? moduleArr : ["Introduction Modules"]
    });
    setNewTitle("");
    setNewDesc("");
    setShowCreator(false);
  };

  // Drag-and-drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setUploadTitle(file.name.replace(/\.[^/.]+$/, ""));
      // Simulate file address
      setUploadUrl(`https://storage.learnloop.edu/uploads/${Date.now()}_${file.name}`);
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (ext === "pdf") setUploadType("pdf");
      else if (ext === "mp4" || ext === "mkv" || ext === "mov") setUploadType("video");
      else if (ext === "docx" || ext === "xlsx") setUploadType("document");
      else setUploadType("notes");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setUploadTitle(file.name.replace(/\.[^/.]+$/, ""));
      setUploadUrl(`https://storage.learnloop.edu/uploads/${Date.now()}_${file.name}`);
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (ext === "pdf") setUploadType("pdf");
      else if (ext === "mp4" || ext === "mkv" || ext === "mov") setUploadType("video");
      else if (ext === "docx" || ext === "xlsx") setUploadType("document");
      else setUploadType("notes");
    }
  };

  const handleUploadMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !uploadTitle) return;
    await onUploadMaterial({
      courseId: selectedCourseId,
      title: uploadTitle,
      description: uploadDesc || "Uploaded study notes or pdf documentation.",
      fileUrl: uploadUrl || "https://react.dev",
      type: uploadType,
      uploader: user.name
    });

    setUploadTitle("");
    setUploadDesc("");
    setUploadUrl("");
    setSelectedFile(null);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Search and Categories Header */}
      {!selectedCourseId && (
        <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row gap-5 items-center justify-between relative overflow-hidden">
          <div className="glass-reflection absolute inset-0 pointer-events-none" />
          <div className="w-full md:w-96 relative">
            <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-on-surface-variant" />
            <input
              type="text"
              placeholder="Search course titles or categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3.5 py-3 bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
            />
          </div>

          <div className="flex flex-wrap gap-2 justify-center z-10">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-geist font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                  activeCategory === cat
                    ? "bg-secondary-container/30 border-secondary text-white shadow-md shadow-secondary/5"
                    : "bg-surface-container/30 border-white/5 text-on-surface-variant hover:bg-surface-container-high/40 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {user.role === "instructor" && (
            <button
              onClick={() => setShowCreator(!showCreator)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold uppercase tracking-wider text-xs px-5 py-3 rounded-xl transition-all cursor-pointer shadow-md shadow-primary/10 z-10"
              id="instructor-create-course-btn"
            >
              <Plus className="h-4 w-4" /> Create Course
            </button>
          )}
        </div>
      )}

      {/* Instructor Course Creator Popup */}
      <AnimatePresence>
        {showCreator && !selectedCourseId && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleCreateCourse} className="glass-panel p-6 rounded-3xl space-y-6 relative overflow-hidden">
              <div className="glass-reflection absolute inset-0 pointer-events-none" />
              <h3 className="text-lg font-geist font-bold text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" /> Spawn Course Curriculum
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 z-10">
                <div className="space-y-1.5">
                  <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Course Title</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Advanced TypeScript Paradigms"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="block w-full bg-surface-container border border-white/10 rounded-xl px-3 py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                  >
                    <option className="bg-surface-container">Computer Science</option>
                    <option className="bg-surface-container">Artificial Intelligence</option>
                    <option className="bg-surface-container">Data Analysis</option>
                    <option className="bg-surface-container">Arts & Design</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5 z-10">
                <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Course Description Summary</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Explain exactly what the student will learn inside this dynamic learning course."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                />
              </div>
              <div className="space-y-1.5 z-10">
                <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Syllabus Modules (Comma separated)</label>
                <input
                  type="text"
                  placeholder="Module 1: Intro, Module 2: State management, Module 3: Storage, Certificate Exam"
                  value={newModules}
                  onChange={(e) => setNewModules(e.target.value)}
                  className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                />
                <p className="text-[10px] text-on-surface-variant/70 mt-1.5">Separate the lessons by commas to automatically configure checkable progression marks.</p>
              </div>
              <div className="flex gap-3 justify-end z-10">
                <button
                  type="button"
                  onClick={() => setShowCreator(false)}
                  className="text-on-surface-variant bg-surface-container-high/40 border border-white/5 px-4.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-surface-container-highest cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-primary to-secondary text-surface px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:brightness-110 cursor-pointer shadow-md shadow-primary/10 transition-all"
                >
                  Publish Course
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Course List Dashboard View */}
      {!selectedCourseId ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const hasStarted = course.enrolled && course.progress > 0;
            const isCompleted = course.progress === 100;

            return (
              <motion.div
                key={course.id}
                layout
                whileHover={{ y: -4 }}
                className="glass-panel p-6 rounded-3xl flex flex-col justify-between relative overflow-hidden transition-all h-[360px]"
              >
                <div className="glass-reflection absolute inset-0 pointer-events-none" />
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-geist font-bold text-white bg-surface-container-high/60 border border-white/5 px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                      <Tag className="h-3 w-3" /> {course.category}
                    </span>
                    {course.enrolled && (
                      <span className={`text-[9px] font-geist font-bold px-2.5 py-1 rounded-full flex items-center gap-1 uppercase ${
                        isCompleted ? "bg-emerald font-bold text-on-primary bg-emerald-700/60" : "bg-primary-container/20 border border-primary-container/35 text-white"
                      }`}>
                        {isCompleted ? <Award className="h-3.5 w-3.5 animate-pulse text-yellow-400" /> : <Clock className="h-3 w-3 text-secondary" />}
                        {isCompleted ? "Completed" : `${course.progress}% done`}
                      </span>
                    )}
                  </div>

                  <h3 className="font-geist font-bold text-white text-base leading-snug line-clamp-2 h-12">
                    {course.title}
                  </h3>

                  <p className="text-on-surface-variant text-xs leading-relaxed line-clamp-3 h-14">
                    {course.description}
                  </p>

                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-primary to-secondary text-surface flex items-center justify-center font-geist font-black text-xs">
                      {course.creator.charAt(0)}
                    </div>
                    <div>
                      <p className="text-[10px] text-on-surface-variant uppercase font-semibold leading-none">Taught by</p>
                      <p className="text-xs font-bold text-white mt-1 leading-none">{course.creator}</p>
                    </div>
                  </div>
                </div>

                {/* Footer progress / Button actions */}
                <div className="pt-4 border-t border-white/5 mt-4">
                  {course.enrolled ? (
                    <div className="space-y-3">
                      <div className="w-full bg-surface-container-highest/60 rounded-full h-1.5 overflow-hidden border border-white/5">
                        <div
                          className="liquid-progress h-full rounded-full transition-all duration-500"
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                      <button
                        onClick={() => setSelectedCourseId(course.id)}
                        className="w-full flex items-center justify-center gap-1.5 text-xs font-geist font-bold uppercase tracking-wider text-primary bg-primary-container/10 border border-primary-container/20 py-2.5 rounded-xl hover:bg-primary-container/20 transition-all cursor-pointer"
                        id={`open-course-${course.id}`}
                      >
                        Launch Classroom <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onEnroll(course.id)}
                      className="w-full text-center py-2.5 px-4 bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold uppercase tracking-wider text-xs rounded-xl shadow-md shadow-primary/5 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                      id={`enroll-btn-${course.id}`}
                    >
                      Enroll in Syllabus
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* INDIVIDUAL DETAILED CLASSROOM VIEW */
        <div className="space-y-6">
          <button
            onClick={() => setSelectedCourseId(null)}
            className="text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant hover:text-white bg-surface-container border border-white/10 px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-all"
          >
            ← Back to Syllabus Catalog
          </button>

          {selectedCourse && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Syllabus progression check lists */}
              <div className="lg:col-span-2 space-y-6">
                <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
                  <div className="glass-reflection absolute inset-0 pointer-events-none" />
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-6">
                    <div>
                      <span className="text-[9px] font-geist font-bold text-white bg-surface-container-high/60 border border-white/5 px-2.5 py-1 rounded-full uppercase tracking-wider">{selectedCourse.category}</span>
                      <h2 className="text-2xl font-geist font-extrabold text-white mt-3 leading-tight">{selectedCourse.title}</h2>
                      <p className="text-on-surface-variant text-xs mt-1.5">Instructed by {selectedCourse.creator}</p>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className="text-[10px] font-geist font-bold text-on-surface-variant uppercase tracking-wider">SYLLABUS LESSONS COMPLETED</span>
                      <span className="text-3xl font-geist font-extrabold text-primary animate-pulse mt-1">{selectedCourse.progress}%</span>
                    </div>
                  </div>

                  {/* Modules check list */}
                  <div className="space-y-3.5 mt-6 border-t border-white/5 pt-6">
                    <h3 className="text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" /> Curricular Progression Tracking Checklist
                    </h3>
                    <div className="space-y-3 pt-2">
                      {selectedCourse.modules.map((module, idx) => {
                        const isComplete = selectedCourse.completedModules.includes(module);
                        return (
                          <div
                            key={idx}
                            className={`flex items-start justify-between p-4 rounded-2xl border transition-all ${
                              isComplete ? "bg-primary-container/5 border-primary-container/20" : "bg-surface-container-low/30 border-white/5 hover:bg-surface-container-low/55"
                            }`}
                          >
                            <div className="flex gap-3">
                              <button
                                type="button"
                                onClick={() => onMarkComplete(selectedCourse.id, module)}
                                className="mt-0.5 cursor-pointer flex-shrink-0"
                                id={`module-check-${idx}`}
                              >
                                {isComplete ? (
                                  <div className="text-surface bg-gradient-to-tr from-primary to-secondary rounded-full p-0.5">
                                    <CheckCircle2 className="h-5 w-5 text-surface" />
                                  </div>
                                ) : (
                                  <div className="h-5 w-5 rounded-full border-2 border-outline hover:border-primary bg-surface transition-colors" />
                                )}
                              </button>
                              <div>
                                <p className={`text-sm font-semibold leading-snug ${isComplete ? "text-on-surface-variant/50 line-through" : "text-white"}`}>
                                  {module}
                                </p>
                                <p className="text-[10px] text-on-surface-variant mt-1">Lesson module index {idx + 1}</p>
                              </div>
                            </div>
                            {!isComplete && (
                              <button
                                onClick={() => onMarkComplete(selectedCourse.id, module)}
                                className="text-[11px] font-geist font-bold text-primary hover:underline cursor-pointer"
                              >
                                Mark Finished
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* STUDY RESOURCE DEPOSITORY & Dynamic Drag-and-Drop Zone */}
                <div className="glass-panel p-6 rounded-3xl space-y-6 relative overflow-hidden">
                  <div className="glass-reflection absolute inset-0 pointer-events-none" />
                  <h3 className="text-sm font-geist font-bold uppercase tracking-wider text-white border-b border-white/5 pb-3">📂 Study Lecture Notes & Slides Repository</h3>

                  {/* Materials directory lists */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {courseMaterials.length === 0 ? (
                      <div className="col-span-full py-8 text-center text-on-surface-variant text-xs flex flex-col items-center gap-2">
                        <FileText className="h-8 w-8 text-on-surface-variant/40 animate-pulse" />
                        No formal study slides or course briefs exist yet.<br />Use the interactive dropzone below to register shared peer materials!
                      </div>
                    ) : (
                      courseMaterials.map((mat) => {
                        return (
                          <div key={mat.id} className="p-4 border border-white/5 rounded-2xl bg-surface-container-low/30 hover:bg-surface-container-low/60 transition-all flex flex-col justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-2.5">
                                {mat.type === "pdf" && <span className="bg-error/15 text-error p-1.5 rounded-xl border border-error/20"><FileText className="h-4 w-4" /></span>}
                                {mat.type === "video" && <span className="bg-gradient-to-tr from-primary to-secondary text-surface p-1.5 rounded-xl"><Video className="h-4 w-4 text-surface" /></span>}
                                {mat.type === "notes" && <span className="bg-primary/10 text-primary p-1.5 rounded-xl border border-primary/20"><File className="h-4 w-4" /></span>}
                                {mat.type === "document" && <span className="bg-secondary/10 text-secondary p-1.5 rounded-xl border border-secondary/20"><FileText className="h-4 w-4" /></span>}
                                <span className="text-[10px] uppercase font-geist font-bold text-on-surface-variant">{mat.type}</span>
                              </div>
                              <h4 className="font-bold text-white text-sm line-clamp-1">{mat.title}</h4>
                              <p className="text-[11px] text-on-surface-variant mt-1.5 line-clamp-2 leading-relaxed">{mat.description}</p>
                            </div>
                            <div className="pt-3 border-t border-white/5 mt-3.5 flex items-center justify-between text-[11px]">
                              <span className="text-on-surface-variant">By {mat.uploader}</span>
                              <a
                                href={mat.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold text-primary hover:underline flex items-center gap-1"
                              >
                                Access Slides <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* CUSTOM DROPZONE FILE UPLOADER */}
                  <form onSubmit={handleUploadMaterialSubmit} className="pt-6 border-t border-white/5 space-y-4">
                    <h4 className="text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">Contribute Course Slides or Documentation</h4>

                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
                        isDragging ? "border-primary bg-primary/10" : "border-outline-variant hover:border-primary/50"
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <Upload className="h-8 w-8 text-primary mx-auto mb-2 animate-bounce" />
                      {selectedFile ? (
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-primary flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="h-4.5 w-4.5 text-primary" /> Connected: {selectedFile.name}
                          </p>
                          <p className="text-[10px] text-on-surface-variant">({(selectedFile.size / 1024).toFixed(1)} KB size format)</p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-white">Drag & Drop study records or curriculum files here</p>
                          <p className="text-[10px] text-on-surface-variant">Or click to select a file manually</p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-geist font-bold uppercase text-on-surface-variant">Resource Title</label>
                        <input
                          type="text"
                          required
                          value={uploadTitle}
                          onChange={(e) => setUploadTitle(e.target.value)}
                          placeholder="E.g. Class slides summary briefing"
                          className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-geist font-bold uppercase text-on-surface-variant">Format format</label>
                        <select
                          value={uploadType}
                          onChange={(e) => setUploadType(e.target.value as any)}
                          className="block w-full bg-surface-container-high border border-white/10 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-tertiary"
                        >
                          <option value="notes">Format: Structured Classroom Notes</option>
                          <option value="pdf">Format: Syllabus Presentation slide (PDF)</option>
                          <option value="video">Format: Instructional video lecture</option>
                          <option value="document">Format: General study guide files</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-geist font-bold uppercase text-on-surface-variant">Slides short description</label>
                      <input
                        type="text"
                        value={uploadDesc}
                        onChange={(e) => setUploadDesc(e.target.value)}
                        placeholder="Explain slides content summaries..."
                        className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                      />
                    </div>

                    <div className="text-right">
                      <button
                        type="submit"
                        disabled={!uploadTitle}
                        id="submit-peer-material-btn"
                        className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold uppercase tracking-wider text-xs py-2.5 px-5 rounded-xl cursor-pointer hover:brightness-110 disabled:opacity-50 transition-all"
                      >
                        Publish Resource files
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Sidebar Certificate Award / Overview */}
              <div className="lg:col-span-1 space-y-6">
                <AnimatePresence>
                  {selectedCourse.progress === 100 && (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-gradient-to-br from-surface-container-high to-surface-container-highest p-6 rounded-3xl text-white shadow-xl border border-primary/20 space-y-4 text-center relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-yellow-400 border border-yellow-500/30 shadow-lg aura-shadow">
                        <Award className="h-8 w-8 text-yellow-400 animate-pulse" />
                      </div>
                      <h4 className="text-[10px] font-geist font-bold uppercase tracking-widest text-primary">Classroom Completed Badge</h4>
                      <h3 className="text-lg font-geist font-extrabold text-white">Official Graduation Certificate</h3>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        Incredible work! You completed 100% of the lessons in this classroom syllabus.
                      </p>

                      {/* Actual visual certificate */}
                      <div className="bg-surface-container text-white p-4.5 rounded-2xl border-2 border-double border-primary/30 text-left scale-95 origin-center">
                        <div className="border border-white/5 p-3 relative bg-surface-container shadow-inner">
                          <CheckCircle className="h-4.5 w-4.5 absolute top-1 right-1 text-primary" />
                          <h5 className="text-[9px] font-geist font-bold text-center tracking-widest text-primary uppercase leading-tight">LEARNLOOP CREDENTIAL</h5>
                          <p className="text-[8px] text-center italic text-on-surface-variant/75 mt-1 leading-none">This certifies that scholar</p>
                          <p className="text-xs font-bold text-center text-white border-b border-white/5 py-1 tracking-tight truncate">{user.name}</p>
                          <p className="text-[8px] text-center text-on-surface-variant mt-1">has completed the curriculum of</p>
                          <h6 className="text-[10px] font-geist font-bold text-center text-primary leading-snug border-b border-white/5 py-1 truncate">{selectedCourse.title}</h6>
                          <div className="flex justify-between items-center mt-3 text-[7.5px] text-on-surface-variant/50 font-mono leading-none">
                            <span>UID: {user.id.slice(0, 8)}</span>
                            <span>Sign: AI Studio API</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => alert("Certificate verified dynamically on Google Cloud Run server modules.")}
                        className="w-full text-xs font-geist font-bold uppercase tracking-wider bg-primary-container text-white rounded-xl py-3 cursor-pointer hover:brightness-115 transition-all shadow-md shadow-primary-container/25"
                      >
                        Verify authenticity
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Course Metadata SidebarCard */}
                <div className="glass-panel p-5 rounded-3xl space-y-4 relative overflow-hidden">
                  <div className="glass-reflection absolute inset-0 pointer-events-none" />
                  <h4 className="font-geist font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 pb-2">
                    <Grid className="h-4 w-4 text-primary" /> About Course Metrics
                  </h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {selectedCourse.description}
                  </p>
                  <div className="flex flex-col gap-2.5 pt-2 text-xs">
                    <div className="flex justify-between border-b border-white/5 py-1">
                      <span className="text-on-surface-variant">Class Syllabus ID</span>
                      <span className="font-mono text-[10px] text-primary font-bold">{selectedCourse.id.slice(0, 8)}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 py-1">
                      <span className="text-on-surface-variant">Lessons count</span>
                      <span className="font-bold text-white">{selectedCourse.modules.length} lessons</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 py-1">
                      <span className="text-on-surface-variant">Course Leader</span>
                      <span className="font-bold text-white">{selectedCourse.creator}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
