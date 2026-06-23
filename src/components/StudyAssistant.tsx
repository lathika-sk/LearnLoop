import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bot, Send, Sparkles, BookOpen, Map, HelpCircle, GraduationCap, ChevronRight, RefreshCw, Layers } from "lucide-react";
import { Course, RoadmapItem } from "../types";

interface StudyAssistantProps {
  courses: Course[];
  apiCallAskAI: (question: string, contextCourseTitle?: string, contextModule?: string) => Promise<{ answer: string }>;
  apiCallGenerateRoadmap: (targetSubject: string) => Promise<{ roadmap: RoadmapItem[]; offline?: boolean }>;
}

// A simple but incredibly styled HTML formatter for markdown from Gemini chatbot responses.
// Avoids compiling issues with external parser packages by rendering headings, bold text, lists, and code segments cleanly.
function SmartMarkdown({ content }: { content: string }) {
  if (!content) return null;

  const lines = content.split("\n");
  let inCodeBlock = false;
  let codeContent: string[] = [];

  return (
    <div className="space-y-2 text-sm leading-relaxed text-on-surface">
      {lines.map((line, idx) => {
        // Toggle code block
        if (line.trim().startsWith("```")) {
          if (inCodeBlock) {
            inCodeBlock = false;
            const blockText = codeContent.join("\n");
            codeContent = [];
            return (
              <pre key={idx} className="bg-surface-container-highest text-tertiary p-4 rounded-xl font-mono text-xs overflow-x-auto shadow-inner border border-white/5 my-3">
                <code>{blockText}</code>
              </pre>
            );
          } else {
            inCodeBlock = true;
            return null;
          }
        }

        if (inCodeBlock) {
          codeContent.push(line);
          return null;
        }

        const trimmed = line.trim();

        // Headers
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="text-sm font-geist font-bold text-white mt-4 mb-2 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-tertiary" /> {trimmed.substring(4)}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={idx} className="text-base font-geist font-extrabold text-white mt-5 border-b border-white/5 pb-1">
              {trimmed.substring(3)}
            </h3>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={idx} className="text-lg font-geist font-black text-white mt-6">
              {trimmed.substring(2)}
            </h2>
          );
        }

        // Bullet points
        if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
          const rawText = trimmed.substring(2);
          return (
            <div key={idx} className="flex items-start gap-2 pl-3 py-0.5">
              <span className="text-tertiary font-bold select-none">•</span>
              <p className="flex-1 text-on-surface-variant">{parseInlineStyles(rawText)}</p>
            </div>
          );
        }

        // Numbered list
        const numMatch = trimmed.match(/^(\d+)\.\s(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-3 py-0.5">
              <span className="text-tertiary-container font-geist font-semibold font-mono text-[11px] bg-tertiary/10 border border-tertiary/20 px-1.5 rounded mt-0.5">{numMatch[1]}</span>
              <p className="flex-1 text-on-surface-variant">{parseInlineStyles(numMatch[2])}</p>
            </div>
          );
        }

        if (trimmed === "") {
          return <div key={idx} className="h-2" />;
        }

        return <p key={idx} className="text-on-surface-variant">{parseInlineStyles(line)}</p>;
      })}
    </div>
  );
}

// Formatter to support bold (**text**) and code blocks (`code`) in-line.
function parseInlineStyles(text: string) {
  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="font-extrabold text-white">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={i} className="bg-surface-container-highest text-tertiary font-mono px-1.5 py-0.5 rounded text-xs select-all border border-white/5">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export default function StudyAssistant({ courses, apiCallAskAI, apiCallGenerateRoadmap }: StudyAssistantProps) {
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string; date: string }>>([
    {
      sender: "ai",
      text: "Hello! I am your LearnLoop AI tutor assistant, powered by the Gemini SDK. Pick any registered classroom syllabus to restrict my explanations, ask me challenging details, or design a custom weekly learning roadmap below!",
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Roadmap State managers
  const [targetSubject, setTargetSubject] = useState("");
  const [roadmap, setRoadmap] = useState<RoadmapItem[] | null>(null);
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [roadmapOfflineNotice, setRoadmapOfflineNotice] = useState(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const selectedCourse = courses.find(c => c.id === selectedCourseId);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const userPrompt = inputVal;
    setMessages(prev => [...prev, {
      sender: "user",
      text: userPrompt,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);

    setInputVal("");
    setLoading(true);

    try {
      const response = await apiCallAskAI(
        userPrompt,
        selectedCourse?.title,
        selectedCourse ? "Entire Syllabi" : undefined
      );

      setMessages(prev => [...prev, {
        sender: "ai",
        text: response.answer,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err: any) {
      setMessages(prev => [...prev, {
        sender: "ai",
        text: `### AI Operation Interrupted\n\nFailed to receive response: ${err.message || 'Check connection attributes or API secrets details.'}`,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetSubject.trim()) return;

    setRoadmapLoading(true);
    setRoadmap(null);
    setRoadmapOfflineNotice(false);

    try {
      const res = await apiCallGenerateRoadmap(targetSubject);
      setRoadmap(res.roadmap);
      if (res.offline) {
        setRoadmapOfflineNotice(true);
      }
    } catch (err) {
      setRoadmap(null);
    } finally {
      setRoadmapLoading(false);
    }
  };

  const promptSuggestions = [
    "Explain React state management hooks in detail",
    "List 5 best tips for CSS Responsive grid design patterns",
    "Give some prompt coaching guidelines for LLM workflows",
    "How does an artificial neural network use error backpropagation?",
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Upper context ground banner */}
      <div className="glass-panel p-5 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden">
        <div className="glass-reflection absolute inset-0 pointer-events-none" />
        <div className="flex items-center gap-3.5 z-10">
          <div className="bg-surface-container-high border border-white/5 p-3 rounded-2xl text-tertiary shadow-md">
            <Bot className="h-6 w-6 text-tertiary" />
          </div>
          <div>
            <h2 className="font-geist font-bold text-white text-base">AI Assistant Grounding Zone</h2>
            <p className="text-xs text-on-surface-variant mt-1">Select an active syllabus course below to narrow tutor answers into your academic context.</p>
          </div>
        </div>

        <div className="z-10 shrink-0">
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="p-2.5 bg-surface-container border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-tertiary font-bold transition-all cursor-pointer"
          >
            <option value="">Context: General Learning Assistance</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>Syllabus: {c.title}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* CHATBOT INTERACTIVE CONSOLE */}
        <div className="glass-panel rounded-3xl flex flex-col h-[600px] relative overflow-hidden">
          <div className="glass-reflection absolute inset-0 pointer-events-none" />
          {/* Header */}
          <div className="p-4 border-b border-white/5 bg-surface-container-low/60 flex items-center justify-between z-10">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary/60 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-tertiary"></span>
              </span>
              <p className="font-geist font-bold text-sm text-white">LearnLoop AI Chat Tutor</p>
            </div>
            {selectedCourse && (
              <span className="text-[10px] font-geist font-bold text-tertiary bg-tertiary/10 border border-tertiary/25 px-2.5 py-0.5 rounded-full uppercase truncate max-w-[200px]">
                Grounding: {selectedCourse.title}
              </span>
            )}
          </div>

          {/* Messages list with Scroll container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 z-10">
            {messages.map((m, idx) => {
              const isAi = m.sender === "ai";
              return (
                <div key={idx} className={`flex ${isAi ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm relative border ${
                    isAi
                      ? "bg-surface-container-high/30 border-white/10 text-on-surface rounded-tl-none"
                      : "bg-gradient-to-tr from-primary to-primary-container border-primary-container text-surface rounded-tr-none font-medium"
                  }`}>
                    {isAi && (
                      <div className="flex items-center gap-1.5 mb-2.5 border-b border-white/5 pb-1.5">
                        <Bot className="h-4 w-4 text-tertiary" />
                        <span className="text-[10px] uppercase font-geist font-bold text-tertiary tracking-wider">Tutor response</span>
                      </div>
                    )}
                    {isAi ? <SmartMarkdown content={m.text} /> : <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.text}</p>}
                    <span className={`block text-[9px] mt-2 text-right ${isAi ? "text-on-surface-variant/70" : "text-surface/80"}`}>{m.date}</span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-surface-container-low/40 border border-white/5 rounded-2xl rounded-tl-none p-4 max-w-[80%] flex items-center gap-3">
                  <div className="animate-spin h-4 w-4 border-2 border-tertiary border-t-transparent rounded-full" />
                  <p className="text-xs text-tertiary font-geist font-bold italic animate-pulse">AI Tutor is generating answer...</p>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Prompt Suggestions */}
          {messages.length === 1 && (
            <div className="p-3 bg-surface-container-low/30 border-t border-white/5 space-y-2 z-10">
              <p className="text-[10px] font-geist font-bold text-on-surface-variant uppercase tracking-widest pl-1">Suggested prompts</p>
              <div className="flex flex-wrap gap-2">
                {promptSuggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setInputVal(s)}
                    className="text-left bg-surface-container-high/40 border border-white/5 text-on-surface text-xs py-1.5 px-3 rounded-lg hover:border-tertiary hover:text-white font-medium cursor-pointer transition-all text-ellipsis overflow-hidden whitespace-nowrap max-w-full"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSendChat} className="p-3.5 border-t border-white/5 bg-surface-container-low rounded-b-2xl flex gap-2 z-10">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask an academic topic explanation, advice, or code guide..."
              className="flex-1 bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3.5 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
              disabled={loading}
              id="ai-chatbot-input"
            />
            <button
              type="submit"
              disabled={loading || !inputVal.trim()}
              className="bg-gradient-to-tr from-primary to-secondary text-surface rounded-xl px-4 py-2 flex items-center justify-center transition-all disabled:opacity-40 cursor-pointer shadow-md shadow-primary/10"
              id="submit-ai-chat-btn"
            >
              <Send className="h-4 w-4 text-surface" />
            </button>
          </form>
        </div>


        {/* AI LEARNING ROADMAP GENERATOR CONTAINER */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between h-[600px] relative overflow-hidden">
          <div className="glass-reflection absolute inset-0 pointer-events-none" />
          <div className="space-y-5 z-10">
            <div className="flex items-center gap-2.5 border-b border-white/5 pb-3">
              <Map className="h-5 w-5 text-tertiary" />
              <div>
                <h3 className="font-geist font-bold text-white text-sm">Learning Path Planner</h3>
                <p className="text-xs text-on-surface-variant mt-1">Provide any target subject or technical job role and Gemini tailors a complete weekly curriculum roadmap.</p>
              </div>
            </div>

            <form onSubmit={handleGenerateRoadmap} className="flex gap-2">
              <input
                type="text"
                required
                value={targetSubject}
                onChange={(e) => setTargetSubject(e.target.value)}
                placeholder="E.g. Rust Programming, D3.js mastering"
                className="flex-1 bg-transparent border-b border-outline-variant py-2 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3 focus:bg-surface-container-low/40 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
              />
              <button
                type="submit"
                disabled={roadmapLoading || !targetSubject.trim()}
                className="bg-gradient-to-r from-primary to-secondary text-surface font-geist font-bold text-xs py-2 px-4 shadow-md shadow-primary/15 rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap"
                id="generate-ai-roadmap-btn"
              >
                {roadmapLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-surface" />}
                Plan Road
              </button>
            </form>

            {roadmapOfflineNotice && (
              <div className="p-3 bg-secondary-container/20 border-l-4 border-secondary text-xs text-secondary rounded-r leading-normal">
                ⚠️ **Notice:** Platform in offline mock fallback. Displaying a structured sample. Define your credentials key for full roadmap generation.
              </div>
            )}

            {/* Roadmap progression grids */}
            <div className="space-y-4 mt-4 overflow-y-auto max-h-[380px] pr-1">
              {roadmapLoading ? (
                <div className="py-24 text-center space-y-3">
                  <div className="animate-spin h-8 w-8 border-4 border-tertiary border-t-transparent rounded-full mx-auto" />
                  <p className="text-xs text-tertiary font-geist font-bold italic animate-pulse">Gemini Flash AI is modeling study roadmap...</p>
                </div>
              ) : roadmap ? (
                roadmap.map((item, id) => (
                  <motion.div
                    key={id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: id * 0.1 }}
                    className="p-4 border border-white/5 rounded-2xl bg-surface-container-high/20 hover:border-white/10 transition-all"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-tertiary text-surface text-[9px] font-geist font-bold px-2 py-0.5 rounded uppercase">{item.week}</span>
                      <h4 className="font-geist font-bold text-white text-sm">{item.topic}</h4>
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed mb-3.5">{item.description}</p>
                    <div className="border-t border-white/5 pt-2 flex flex-wrap gap-1.5 items-center">
                      <span className="text-[9px] font-geist font-bold text-on-surface-variant uppercase tracking-widest leading-none">Resources:</span>
                      {item.resources.map((res, rid) => (
                        <span key={rid} className="bg-surface-container-high text-tertiary text-[10px] px-2.5 py-0.5 rounded font-mono font-bold border border-white/5">{res}</span>
                      ))}
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="py-16 text-center text-on-surface-variant text-xs flex flex-col items-center gap-3">
                  <Layers className="h-10 w-10 text-on-surface-variant/40 animate-pulse" />
                  <span>No learning roadmaps constructed yet.<br />Enter your educational goals to generate customized progression courses instantly.</span>
                </div>
              )}
            </div>
          </div>

          {/* Footer warning */}
          <div className="pt-3 border-t border-white/5 text-[9px] text-tertiary font-geist font-bold uppercase tracking-wider text-center z-10 leading-none">
            ⚡ Powered by Google Gemini Flash Model
          </div>
        </div>
      </div>
    </div>
  );
}
