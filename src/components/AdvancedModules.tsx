import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Briefcase, Sparkles, FileText, Target, HelpCircle, ArrowRight, CheckCircle,
  Clipboard, Activity, Send, Award, BookOpen, UserCheck, RefreshCw, Star
} from "lucide-react";
import { Course, User, InterviewQuestion } from "../types";

interface AdvancedModulesProps {
  user: User;
  courses: (Course & { enrolled: boolean; progress: number; completedModules: string[] })[];
  apiCallBuildResume: (name: string, email: string, courses: any[], skills: string[]) => Promise<{ resumeMarkdown: string }>;
  apiCallGetInterviewPrep: (topic: string) => Promise<{ questions: InterviewQuestion[]; offline?: boolean }>;
  apiCallCritiqueAnswer: (question: string, answer: string) => Promise<{ feedback: string }>;
  apiCallSkillGap: (targetCareer: string, currentSkills: string[], completedCourses: any[]) => Promise<any>;
}

export default function AdvancedModules({
  user,
  courses,
  apiCallBuildResume,
  apiCallGetInterviewPrep,
  apiCallCritiqueAnswer,
  apiCallSkillGap
}: AdvancedModulesProps) {
  const [activeTab, setActiveTab] = useState<"resume" | "skill-gap" | "interview">("resume");

  // RESUME BUILDER STATES
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeMarkdown, setResumeMarkdown] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // SKILL GAP STATES
  const [targetCareer, setTargetCareer] = useState("");
  const [gapLoading, setGapLoading] = useState(false);
  const [gapData, setGapData] = useState<{ skillsNeeded: string[]; gapAnalysis: string; recommendations: string[] } | null>(null);

  // INTERVIEW PREP STATES
  const [interviewTopic, setInterviewTopic] = useState("");
  const [prepQuestions, setPrepQuestions] = useState<InterviewQuestion[]>([]);
  const [prepLoading, setPrepLoading] = useState(false);
  const [prepOffline, setPrepOffline] = useState(false);

  const [activeQuestion, setActiveQuestion] = useState<InterviewQuestion | null>(null);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [critiqueLoading, setCritiqueLoading] = useState(false);
  const [critiqueFeedback, setCritiqueFeedback] = useState<string | null>(null);

  const completedCourses = courses.filter(c => c.progress === 100);

  // Resume builder action
  const handleBuildResume = async () => {
    setResumeLoading(true);
    setResumeMarkdown(null);
    try {
      const res = await apiCallBuildResume(user.name, user.email, completedCourses, user.skills);
      setResumeMarkdown(res.resumeMarkdown);
    } catch (err) {
      alert("Resume compilation error.");
    } finally {
      setResumeLoading(false);
    }
  };

  const handleCopyResume = () => {
    if (!resumeMarkdown) return;
    navigator.clipboard.writeText(resumeMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Skill gap planner action
  const handleSkillGapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCareer.trim()) return;

    setGapLoading(true);
    setGapData(null);
    try {
      const res = await apiCallSkillGap(targetCareer, user.skills, completedCourses);
      setGapData(res);
    } catch (err) {
      alert("Skill gap compile failed");
    } finally {
      setGapLoading(false);
    }
  };

  // Interview preparation questions load
  const handleLoadInterviewPrep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewTopic.trim()) return;

    setPrepLoading(true);
    setPrepQuestions([]);
    setActiveQuestion(null);
    setCritiqueFeedback(null);
    setStudentAnswer("");

    try {
      const res = await apiCallGetInterviewPrep(interviewTopic);
      setPrepQuestions(res.questions);
      setPrepOffline(!!res.offline);
    } catch (err) {
      alert("Failed loading interview trainer profiles.");
    } finally {
      setPrepLoading(false);
    }
  };

  // Critique response submit
  const handleCritiqueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !studentAnswer.trim()) return;

    setCritiqueLoading(true);
    setCritiqueFeedback(null);
    try {
      const res = await apiCallCritiqueAnswer(activeQuestion.question, studentAnswer);
      setCritiqueFeedback(res.feedback);
    } catch (err) {
      alert("AI critique parsing error.");
    } finally {
      setCritiqueLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Upper Module selector tabs */}
      <div className="glass-panel p-2.5 rounded-3xl flex flex-wrap gap-2 justify-center sm:justify-start relative overflow-hidden">
        <div className="glass-reflection absolute inset-0 pointer-events-none" />
        <button
          onClick={() => setActiveTab("resume")}
          className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-geist font-bold uppercase tracking-wider cursor-pointer transition-all z-10 ${
            activeTab === "resume" ? "bg-gradient-to-tr from-primary to-secondary text-surface shadow-md shadow-primary/10" : "text-on-surface-variant hover:bg-surface-container hover:text-white"
          }`}
          id="tab-resume-builder"
        >
          <FileText className="h-4 w-4" /> AI Resume Architect
        </button>
        <button
          onClick={() => setActiveTab("skill-gap")}
          className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-geist font-bold uppercase tracking-wider cursor-pointer transition-all z-10 ${
            activeTab === "skill-gap" ? "bg-gradient-to-tr from-primary to-secondary text-surface shadow-md shadow-primary/10 animate-pulse" : "text-on-surface-variant hover:bg-surface-container hover:text-white"
          }`}
          id="tab-skill-gap"
        >
          <Target className="h-4 w-4" /> Skill Gap Planner
        </button>
        <button
          onClick={() => setActiveTab("interview")}
          className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-geist font-bold uppercase tracking-wider cursor-pointer transition-all z-10 ${
            activeTab === "interview" ? "bg-gradient-to-tr from-primary to-secondary text-surface shadow-md shadow-primary/10" : "text-on-surface-variant hover:bg-surface-container hover:text-white"
          }`}
          id="tab-interview-prep"
        >
          <Briefcase className="h-4 w-4" /> Interview Coach
        </button>
      </div>

      <div className="glass-panel rounded-3xl p-6 relative overflow-hidden min-h-[480px]">
        <div className="glass-reflection absolute inset-0 pointer-events-none" />

        {/* TAB 1: RESUME BUILDER */}
        {activeTab === "resume" && (
          <div className="space-y-6 z-10 relative">
            <div className="space-y-1.5 border-b border-white/5 pb-3">
              <h3 className="font-geist font-bold text-white text-base flex items-center gap-2">
                <FileText className="h-5 w-5 text-tertiary" /> Professional Careers Resume Architect
              </h3>
              <p className="text-xs text-on-surface-variant">
                Synthesizes your academic records, completed coursework certificates, and listed technical proficiencies into a beautifully articulated Markdown CV ready for exports.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Profile configurations overview */}
              <div className="lg:col-span-1 p-5 border border-white/5 rounded-2xl bg-surface-container-low/35 space-y-4">
                <h4 className="font-geist font-bold text-white text-xs uppercase tracking-wider">Source student metadata</h4>

                <div className="space-y-4 text-xs">
                  <div className="border-b border-white/5 pb-2">
                    <span className="text-on-surface-variant text-[10px] uppercase font-bold">Scholar Name</span>
                    <p className="font-bold text-white mt-1">{user.name}</p>
                  </div>
                  <div className="border-b border-white/5 pb-2">
                    <span className="text-on-surface-variant text-[10px] uppercase font-bold">Email Coordinate</span>
                    <p className="font-bold text-white mt-1">{user.email}</p>
                  </div>
                  <div className="border-b border-white/5 pb-2">
                    <span className="text-on-surface-variant text-[10px] uppercase font-bold">Verified Skills</span>
                    <p className="font-bold text-white mt-1">
                      {user.skills.length > 0 ? user.skills.join(", ") : "None declared yet (update in Profile)"}
                    </p>
                  </div>
                  <div>
                    <span className="text-on-surface-variant text-[10px] uppercase font-bold">Completed syllabus classes</span>
                    {completedCourses.length === 0 ? (
                      <p className="text-error font-geist font-bold mt-1 uppercase text-[10px] tracking-wider">0 classes graduated</p>
                    ) : (
                      <ul className="mt-2.5 space-y-2">
                        {completedCourses.map(c => (
                          <li key={c.id} className="font-bold text-white/90 list-disc ml-4 selection:bg-primary">{c.title}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBuildResume}
                  disabled={resumeLoading}
                  className="w-full bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110 disabled:opacity-50 transition-all shadow-md shadow-primary/10 mt-6"
                  id="trigger-compile-resume"
                >
                  {resumeLoading ? <RefreshCw className="h-4 w-4 animate-spin text-surface" /> : <Sparkles className="h-4 w-4 text-surface" />}
                  Compile AI Resume Markdown
                </button>
              </div>

              {/* MD Output pane */}
              <div className="lg:col-span-2 space-y-4">
                <h4 className="font-geist font-bold text-white text-xs uppercase tracking-wider flex items-center justify-between">
                  <span>Output Preview Console</span>
                  {resumeMarkdown && (
                    <button
                      onClick={handleCopyResume}
                      className="bg-tertiary/10 border border-tertiary/25 text-tertiary font-geist font-bold text-[10px] px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer hover:bg-tertiary hover:text-surface transition-all"
                    >
                      <Clipboard className="h-3.5 w-3.5" /> {copied ? "Copied!" : "Copy Markdown"}
                    </button>
                  )}
                </h4>

                <div className="border border-white/5 rounded-2xl h-[340px] bg-surface-container-low/40 p-5 overflow-y-auto shadow-inner text-on-surface text-xs font-mono leading-relaxed select-all">
                  {resumeLoading ? (
                    <div className="flex flex-col items-center justify-center h-full space-y-3 font-sans">
                      <div className="animate-spin h-6 w-6 border-3 border-tertiary border-t-transparent rounded-full" />
                      <p className="text-tertiary italic font-geist font-bold text-xs animate-pulse">Gemini writer is weaving markdown profiles...</p>
                    </div>
                  ) : resumeMarkdown ? (
                    <pre className="whitespace-pre-wrap">{resumeMarkdown}</pre>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-2 text-on-surface-variant font-sans">
                      <Clipboard className="h-8 w-8 text-on-surface-variant/40 animate-pulse" />
                      <span>Workspace idle.<br />Publish the course CV compiler above to draft professional markdown document summaries.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SKILL GAP PLANNER */}
        {activeTab === "skill-gap" && (
          <div className="space-y-6 z-10 relative">
            <div className="space-y-1.5 border-b border-white/5 pb-3">
              <h3 className="font-geist font-bold text-white text-base flex items-center gap-2">
                <Target className="h-5 w-5 text-tertiary" /> Career Competence Analyzer
              </h3>
              <p className="text-xs text-on-surface-variant">
                Evaluates transition career paths against your catalog of current learning credentials. Outlines exactly what technical proficiencies require expansion.
              </p>
            </div>

            <form onSubmit={handleSkillGapSubmit} className="flex gap-2 max-w-xl z-20 relative">
              <input
                type="text"
                required
                value={targetCareer}
                onChange={(e) => setTargetCareer(e.target.value)}
                placeholder="E.g. Junior AI Engineer, React Architect"
                className="flex-1 bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
              />
              <button
                type="submit"
                disabled={gapLoading || !targetCareer.trim()}
                className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-2.5 px-5 rounded-xl shadow-md shadow-primary/10 flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap"
                id="submit-gap-analysis-query"
              >
                {gapLoading ? <RefreshCw className="h-4 w-4 animate-spin text-surface" /> : <Sparkles className="h-4 w-4 text-surface" />}
                Analyze Gaps
              </button>
            </form>

            <AnimatePresence>
              {gapLoading ? (
                <div className="py-24 text-center space-y-3 font-sans">
                  <div className="animate-spin h-8 w-8 border-4 border-tertiary border-t-transparent rounded-full mx-auto" />
                  <p className="text-xs text-tertiary font-geist font-bold italic animate-pulse">Gemini model auditing missing career competencies...</p>
                </div>
              ) : gapData ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2"
                >
                  {/* Analysis detailed */}
                  <div className="md:col-span-2 p-5 border border-white/5 bg-surface-container-low/30 rounded-2xl space-y-4">
                    <h4 className="font-geist font-bold text-white text-sm flex items-center gap-2"><Activity className="h-4.5 w-4.5 text-tertiary animate-pulse" /> AI Gap Diagnostics Analysis</h4>
                    {/* Diagnostic breakdown rendering */}
                    <div className="text-xs text-on-surface-variant leading-relaxed space-y-3">
                      {gapData.gapAnalysis.split("\n").map((chunk, ci) => {
                        if (chunk.trim() === "") return <div key={ci} className="h-2" />;
                        return <p key={ci}>{chunk}</p>;
                      })}
                    </div>
                  </div>

                  {/* Skills tags and Action list */}
                  <div className="md:col-span-1 space-y-6">
                    <div className="p-4 border border-error/20 bg-error/5 rounded-2xl space-y-3">
                      <h4 className="font-geist font-bold text-error text-xs uppercase tracking-wider flex items-center gap-1">⚠️ Missing Requirements</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {gapData.skillsNeeded.map((skill, si) => (
                          <span key={si} className="bg-error/15 text-error border border-error/20 text-[10px] px-2.5 py-0.5 rounded-md font-bold font-mono uppercase">{skill}</span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 border border-white/5 bg-surface-container rounded-2xl space-y-3">
                      <h4 className="font-geist font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1 text-primary">🚀 Action Guidelines</h4>
                      <div className="space-y-2.5 text-xs">
                        {gapData.recommendations.map((rec, ri) => (
                          <div key={ri} className="flex gap-2 items-start text-on-surface-variant">
                            <CheckCircle className="h-4.5 w-4.5 text-primary flex-shrink-0 mt-0.5" />
                            <p>{rec}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="py-16 text-center text-on-surface-variant text-xs flex flex-col items-center gap-3">
                  <Target className="h-10 w-10 text-on-surface-variant/40 animate-pulse" />
                  <span>Analyzer idle.<br />Specify your goal professional transition role (e.g. Pandas Analyst) to query missing details.</span>
                </div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* TAB 3: INTERVIEW PREPARATION MODULE */}
        {activeTab === "interview" && (
          <div className="space-y-6 z-10 relative">
            <div className="space-y-1.5 border-b border-white/5 pb-3">
              <h3 className="font-geist font-bold text-white text-base flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-tertiary" /> Professional Mock Interview Coach
              </h3>
              <p className="text-xs text-on-surface-variant">
                Select your technical focus. Provide behavioral responses, obtain score metrics dynamically, and view coach feedback outlining perfect alternatives.
              </p>
            </div>

            <form onSubmit={handleLoadInterviewPrep} className="flex gap-2 max-w-xl z-20 relative">
              <input
                type="text"
                required
                value={interviewTopic}
                onChange={(e) => setInterviewTopic(e.target.value)}
                placeholder="E.g. React SPA developer, SQL administrator, ML engineer"
                className="flex-1 bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
              />
              <button
                type="submit"
                disabled={prepLoading || !interviewTopic.trim()}
                className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-2.5 px-5 rounded-xl shadow-md shadow-primary/10 flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap"
                id="load-interview-prep-btn"
              >
                {prepLoading ? <RefreshCw className="h-4 w-4 animate-spin text-surface" /> : <Briefcase className="h-4 w-4 text-surface" />}
                Train Coach
              </button>
            </form>

            {prepQuestions.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start pt-2">
                {/* Questions choices listing */}
                <div className="lg:col-span-1 border border-white/5 rounded-2xl p-4 bg-surface-container-low/30 space-y-3.5">
                  <h4 className="font-geist font-bold text-white text-xs uppercase tracking-wider">Mock questions registry</h4>
                  <div className="space-y-2">
                    {prepQuestions.map((q, qi) => {
                      const isAct = activeQuestion?.id === q.id;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            setActiveQuestion(q);
                            setCritiqueFeedback(null);
                            setStudentAnswer("");
                          }}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold leading-relaxed transition-all cursor-pointer ${
                            isAct
                              ? "bg-gradient-to-tr from-primary to-secondary text-surface border-transparent font-bold shadow-md shadow-primary/10"
                              : "bg-surface-container text-on-surface-variant hover:border-white/10 hover:text-white border-white/5"
                          }`}
                        >
                          Q{qi+1}: {q.question}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Answer pane */}
                <div className="lg:col-span-2 space-y-4">
                  {activeQuestion ? (
                    <div className="bg-surface-container-low/20 border border-white/5 p-5 rounded-2xl space-y-4">
                      {/* Hints zone */}
                      <div className="bg-secondary-container/20 p-3.5 rounded-2xl border-l-4 border-secondary text-xs text-secondary leading-relaxed">
                        💡 **Coach Hint Advice:** {activeQuestion.tips}
                      </div>

                      <h4 className="font-geist font-bold text-white text-sm leading-relaxed">{activeQuestion.question}</h4>

                      <form onSubmit={handleCritiqueSubmit} className="space-y-4">
                        <textarea
                          required
                          rows={4}
                          value={studentAnswer}
                          onChange={(e) => setStudentAnswer(e.target.value)}
                          placeholder="Type your mock response to the board question here..."
                          className="block w-full bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                        />
                        <div className="text-right">
                          <button
                            type="submit"
                            disabled={critiqueLoading || !studentAnswer.trim()}
                            id="submit-interview-answer-feedback"
                            className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-2.5 px-5 rounded-xl transition-all cursor-pointer shadow-md shadow-primary/10 flex items-center gap-1.5 ml-auto hover:brightness-110 active:scale-95"
                          >
                            {critiqueLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin text-surface" /> : <Send className="h-3.5 w-3.5 text-surface" />}
                            Critique Answer
                          </button>
                        </div>
                      </form>

                      {/* AI Feedback critique view */}
                      <AnimatePresence>
                        {critiqueFeedback && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-5 border border-white/5 bg-surface-container rounded-2xl shadow-sm text-on-surface leading-relaxed text-xs space-y-3.5 overflow-y-auto max-h-[300px]"
                          >
                            <h5 className="font-geist font-bold text-white text-sm border-b border-white/5 pb-2 flex items-center gap-1.5">
                              <UserCheck className="h-4.5 w-4.5 text-tertiary animate-pulse" /> Coach Evaluation Feedback report
                            </h5>

                            <div className="space-y-2">
                              {critiqueFeedback.split("\n").map((line, li) => {
                                const trimmed = line.trim();
                                if (trimmed.startsWith("### ") || trimmed.startsWith("## ")) {
                                  return (
                                    <h6 key={li} className="font-geist font-bold text-tertiary text-xs mt-4 flex items-center gap-1">
                                      {trimmed.replace(/^[# ]+/g, "")}
                                    </h6>
                                  );
                                }
                                if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
                                  return (
                                    <div key={li} className="flex gap-2 pl-2.5 py-0.5">
                                      <span className="text-tertiary font-bold">•</span>
                                      <span className="text-on-surface-variant">{trimmed.replace(/^[* -]+/g, "")}</span>
                                    </div>
                                  );
                                }
                                return <p key={li} className="leading-relaxed mt-1 text-on-surface-variant">{trimmed}</p>;
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <div className="text-center py-16 text-on-surface-variant text-xs flex flex-col items-center justify-center border border-dashed border-white/10 rounded-2xl h-64 bg-surface-container-low/10">
                      <HelpCircle className="h-8 w-8 text-on-surface-variant/40 animate-pulse" />
                      <span>Select a specific mock target interview question on the left to initiate feedback loops.</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {prepQuestions.length === 0 && !prepLoading && (
              <div className="py-16 text-center text-on-surface-variant text-xs flex flex-col items-center justify-center border border-dashed border-white/10 rounded-2xl h-64 bg-surface-container-low/10">
                <Briefcase className="h-10 w-10 text-on-surface-variant/40 animate-pulse" />
                <span>Coach idle.<br />Specify your professional focus skill (e.g. Machine Learning) to load questions registry.</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
