import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  HelpCircle, Sparkles, BookOpen, Clock, Award, CheckCircle2, AlertTriangle, ArrowRight,
  RotateCcw, RefreshCw
} from "lucide-react";
import { Quiz, Course } from "../types";

interface QuizModuleProps {
  userId: string;
  quizzes: Quiz[];
  courses: Course[];
  scores: any[];
  onSubmitScore: (quizId: string, score: number, scoreFraction: string) => Promise<void>;
  apiCallGenerateAIQuiz: (topic: string, courseTitle?: string) => Promise<{ title: string; questions: any[]; offline?: boolean }>;
}

export default function QuizModule({
  userId,
  quizzes,
  courses,
  scores,
  onSubmitScore,
  apiCallGenerateAIQuiz
}: QuizModuleProps) {
  // AI Generator States
  const [targetTopic, setTargetTopic] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [customAIQuiz, setCustomAIQuiz] = useState<Quiz | null>(null);
  const [offlineNotice, setOfflineNotice] = useState(false);

  // Active quiz board States
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  // Completed scores view
  const [isFinished, setIsFinished] = useState(false);

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setCorrectCount(0);
    setIsFinished(false);
  };

  const handleOptionSelect = (optionIdx: number) => {
    if (isSubmitted) return;
    setSelectedOption(optionIdx);
  };

  const handleQuestionSubmit = () => {
    if (selectedOption === null) return;
    setIsSubmitted(true);

    const question = activeQuiz?.questions[currentIdx];
    if (selectedOption === question?.correctAnswerIndex) {
      setCorrectCount(prev => prev + 1);
    }
  };

  const handleNext = async () => {
    if (!activeQuiz) return;
    setSelectedOption(null);
    setIsSubmitted(false);

    if (currentIdx + 1 < activeQuiz.questions.length) {
      setCurrentIdx(currentIdx + 1);
    } else {
      // Quiz Finished!
      const finalScore = Math.round((correctCount / activeQuiz.questions.length) * 100);
      const scoreFractionStr = `${correctCount}/${activeQuiz.questions.length}`;

      await onSubmitScore(activeQuiz.id, finalScore, scoreFractionStr);
      setIsFinished(true);
    }
  };

  const handleGenerateAIQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetTopic.trim()) return;

    setAiLoading(true);
    setCustomAIQuiz(null);
    setOfflineNotice(false);

    try {
      const res = await apiCallGenerateAIQuiz(targetTopic);
      const newQuiz: Quiz = {
        id: `quiz-ai-${Date.now()}`,
        title: res.title,
        courseId: "ai-generated",
        questions: res.questions,
        isCustomAI: true
      };

      setCustomAIQuiz(newQuiz);
      if (res.offline) {
        setOfflineNotice(true);
      }
      startQuiz(newQuiz);
    } catch (err) {
      alert("AI generator failed to respond. Refresh or try another query.");
    } finally {
      setAiLoading(false);
      setTargetTopic("");
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Upper AI Assessment Creator */}
      {!activeQuiz && (
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 border-b-2 border-b-tertiary/20">
          <div className="glass-reflection absolute inset-0 pointer-events-none" />
          <div className="space-y-1.5 z-10">
            <h3 className="text-base font-geist font-bold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-tertiary" /> AI Practice Exam Generator
            </h3>
            <p className="text-xs text-on-surface-variant max-w-xl leading-relaxed">
              Struggling with a concept? Enter any study subject (e.g. CSS Grid, neural networks, quadratic variables) and Gemini builds an instant, dynamic quiz complete with comprehensive explanations.
            </p>
          </div>

          <form onSubmit={handleGenerateAIQuizSubmit} className="w-full md:w-96 flex gap-2 z-10">
            <input
              type="text"
              required
              disabled={aiLoading}
              value={targetTopic}
              onChange={(e) => setTargetTopic(e.target.value)}
              placeholder="E.g. JavaScript Arrays, Data Normalization"
              className="flex-1 bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3.5 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
            />
            <button
              type="submit"
              disabled={aiLoading || !targetTopic.trim()}
              className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-2 px-5 rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap"
              id="submit-ai-quiz-generation"
            >
              {aiLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-surface" />}
              Build Quiz
            </button>
          </form>
        </div>
      )}

      {/* ACTIVE TESTING BOARD CENTER */}
      {activeQuiz ? (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden max-w-3xl mx-auto">
          <div className="glass-reflection absolute inset-0 pointer-events-none" />
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-4 z-10 relative">
            <div>
              <span className={`text-[9px] font-geist font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 w-max ${
                activeQuiz.isCustomAI ? "bg-tertiary/10 border border-tertiary/20 text-tertiary" : "bg-primary-container/20 border border-primary/25 text-white"
              }`}>
                {activeQuiz.isCustomAI ? <Sparkles className="h-3 w-3" /> : <HelpCircle className="h-3 w-3" />}
                {activeQuiz.isCustomAI ? "Grounded AI Practice" : "Standard Class Exam"}
              </span>
              <h2 className="text-lg font-geist font-bold text-white mt-3">{activeQuiz.title}</h2>
            </div>

            {!isFinished && (
              <span className="text-xs font-geist font-bold text-on-surface-variant font-mono">
                Q. {currentIdx + 1} / {activeQuiz.questions.length}
              </span>
            )}
          </div>

          {offlineNotice && (
            <div className="p-3 bg-secondary-container/20 border-l-4 border-secondary text-xs text-secondary rounded-r mt-3 z-10 relative">
              ⚠️ In offline fallback mode. Displaying sample practice test. Configure your secrets to launch unlimited custom dynamic queries.
            </div>
          )}

          {/* Core questions flow */}
          {!isFinished ? (
            <div className="space-y-6 pt-4 z-10 relative">
              {/* Question heading */}
              <h3 className="font-geist font-bold text-white text-base leading-relaxed">
                {activeQuiz.questions[currentIdx].question}
              </h3>

              {/* Choices list */}
              <div className="space-y-3">
                {activeQuiz.questions[currentIdx].options.map((option, idx) => {
                  const isCurSelected = selectedOption === idx;
                  const isCorrectAnswer = idx === activeQuiz.questions[currentIdx].correctAnswerIndex;

                  let optionStyle = "border-white/5 bg-surface-container-low/30 hover:border-white/10 text-on-surface-variant";

                  if (isCurSelected) {
                    optionStyle = "border-primary bg-primary-container/15 text-white";
                  }

                  if (isSubmitted) {
                    if (isCorrectAnswer) {
                      optionStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-300 font-bold";
                    } else if (isCurSelected) {
                      optionStyle = "border-error bg-error/10 text-error line-through";
                    } else {
                      optionStyle = "border-white/5 bg-surface-container-low/10 opacity-40 text-on-surface-variant/40";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleOptionSelect(idx)}
                      disabled={isSubmitted}
                      className={`w-full text-left p-4 rounded-2xl border text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer ${optionStyle}`}
                      id={`quiz-option-${idx}`}
                    >
                      <span className={`h-6 w-6 rounded-lg font-mono flex items-center justify-center text-[10px] font-bold ${
                        isCurSelected
                          ? "bg-gradient-to-tr from-primary to-secondary text-surface"
                          : "bg-surface-container-high border border-white/5 text-on-surface-variant"
                      }`}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Explanations block */}
              <AnimatePresence>
                {isSubmitted && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="p-4 rounded-2xl border border-white/5 bg-surface-container-high/40 overflow-hidden"
                  >
                    <h4 className="text-[10px] font-geist font-bold uppercase tracking-wider text-tertiary mb-1.5 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-tertiary" /> Instructor Explanation Insights
                    </h4>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {activeQuiz.questions[currentIdx].explanation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation button triggers */}
              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                {!isSubmitted ? (
                  <button
                    onClick={handleQuestionSubmit}
                    disabled={selectedOption === null}
                    id="submit-quiz-answer-btn"
                    className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-2.5 px-6 rounded-xl cursor-pointer disabled:opacity-45"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <button
                    onClick={handleNext}
                    id="next-quiz-question-btn"
                    className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-2.5 px-6 rounded-xl cursor-pointer flex items-center gap-1"
                  >
                    {currentIdx + 1 < activeQuiz.questions.length ? "Next Question" : "Complete Exam"} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* SCORE DIAGNOSTIC INTERFACE */
            <div className="text-center py-10 space-y-6 z-10 relative">
              <div className="h-20 w-20 bg-primary-container/20 border border-primary/20 text-primary rounded-full mx-auto flex items-center justify-center aura-shadow">
                <Award className="h-10 w-10 animate-pulse" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-geist font-black text-white">Exam Assessment Finalized!</h3>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">Evaluation Metrics Achieved</p>
                <p className="text-5xl font-geist font-black text-primary my-3">
                  {Math.round((correctCount / activeQuiz.questions.length) * 100)}%
                </p>
                <p className="text-xs font-semibold text-on-surface-variant">
                  You resolved {correctCount} correct marks out of {activeQuiz.questions.length} question modules.
                </p>
              </div>

              <p className="text-xs text-on-surface-variant max-w-sm mx-auto leading-relaxed border border-dashed border-white/10 bg-surface-container-high/40 p-3.5 rounded-2xl">
                🚀 Experience Points (XP) and grades have been integrated into your academic dashboards instantly! Keep going!
              </p>

              <div className="flex gap-2 justify-center items-center pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => startQuiz(activeQuiz)}
                  className="flex items-center gap-1.5 border border-white/10 text-on-surface-variant text-xs py-2.5 px-4 rounded-xl hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 animate-spin" /> Retry Exam
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQuiz(null)}
                  className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-2.5 px-5 rounded-xl cursor-pointer"
                >
                  Assessments Hub
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* QUIZ HOMEPAGE CORE LIST OF QUIZZES */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between">
            <div className="glass-reflection absolute inset-0 pointer-events-none" />
            <div className="space-y-4 z-10">
              <h3 className="font-geist font-bold text-white text-sm flex items-center gap-2 border-b border-white/5 pb-3">
                <BookOpen className="h-5 w-5 text-primary" /> Practice Course Assessments
              </h3>

              <div className="space-y-3">
                {quizzes.map((quiz) => {
                  const quizScore = scores.find(s => s.quizId === quiz.id);

                  return (
                    <div
                      key={quiz.id}
                      className="p-4 border border-white/5 bg-surface-container-low/30 hover:border-white/10 rounded-2xl transition-all flex items-center justify-between gap-3"
                    >
                      <div>
                        <h4 className="font-bold text-white text-sm leading-tight">{quiz.title}</h4>
                        <p className="text-[9px] text-on-surface-variant font-mono mt-1 uppercase">Syllabus Exam • {quiz.questions.length} MCQs</p>
                        {quizScore && (
                          <span className="inline-block mt-2.5 text-[9px] font-geist font-bold text-primary bg-primary-container/10 border border-primary/20 px-2.5 py-0.5 rounded uppercase">
                            Grade: {quizScore.score}% ({quizScore.scoreFraction})
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => startQuiz(quiz)}
                        id={`start-quiz-${quiz.id}`}
                        className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-2 px-4.5 rounded-xl cursor-pointer hover:brightness-110 shrink-0 transition-all"
                      >
                        {quizScore ? "Review" : "Launch"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dynamic scorecard list side column */}
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between">
            <div className="glass-reflection absolute inset-0 pointer-events-none" />
            <div className="space-y-4 z-10 w-full">
              <h3 className="font-geist font-bold text-white text-sm flex items-center gap-2 border-b border-white/5 pb-3">
                <Award className="h-5 w-5 text-primary" /> Quiz Scorecard Ledger
              </h3>

              {scores.length === 0 ? (
                <div className="py-12 text-center text-on-surface-variant text-xs flex flex-col items-center gap-2.5">
                  <HelpCircle className="h-8 w-8 text-on-surface-variant/40 animate-pulse" />
                  No grading audits registered yet.<br />Take any practice test course and register results here!
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {scores.map((score, sidx) => {
                    const quizName = quizzes.find(q => q.id === score.quizId)?.title || "AI Generated Subject Evaluation";
                    return (
                      <div key={sidx} className="p-3 bg-surface-container border border-white/5 rounded-2xl flex items-center justify-between text-xs">
                        <div className="min-w-0 pr-2">
                          <h4 className="font-bold text-white truncate max-w-[180px]">{quizName}</h4>
                          <p className="text-[9px] text-on-surface-variant mt-0.5">Attempted: {new Date(score.takenAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono font-bold text-primary text-sm">{score.score}%</span>
                          <p className="text-[9px] text-on-surface-variant">{score.scoreFraction} Correct</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
