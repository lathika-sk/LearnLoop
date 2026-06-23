import React, { useState } from "react";
import { motion } from "motion/react";
import { LogIn, UserPlus, BookOpen, Sparkles, User, Mail, Shield, Award } from "lucide-react";
import { User as UserType } from "../types";

interface AuthProps {
  onLoginSuccess: (user: UserType) => void;
  apiCallRegister: (name: string, email: string, role: string) => Promise<{ user: UserType }>;
  apiCallLogin: (email: string) => Promise<{ user: UserType }>;
}

export default function AuthScreen({ onLoginSuccess, apiCallRegister, apiCallLogin }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("lathikask26@gmail.com"); // Pre-populated for fast preview experience!
  const [name, setName] = useState("");
  const [role, setRole] = useState<"student" | "instructor">("student");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please fill in all requested fields.");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const result = await apiCallLogin(email);
        onLoginSuccess(result.user);
      } else {
        if (!name) {
          setError("Name is required for registration.");
          setLoading(false);
          return;
        }
        const result = await apiCallRegister(name, email, role);
        onLoginSuccess(result.user);
      }
    } catch (err: any) {
      setError(err.message || "Authentication attempt failed. Check details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface relative overflow-hidden flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      {/* Dynamic ambient aura in background */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-secondary/15 blur-[120px] pointer-events-none" />

      <div className="absolute top-6 left-6 flex items-center gap-2.5">
        <div className="bg-gradient-to-tr from-primary to-secondary text-on-primary p-2.5 rounded-2xl shadow-lg border border-white/10">
          <BookOpen className="h-6 w-6 text-surface" />
        </div>
        <div>
          <span className="font-geist font-bold text-xl tracking-tight text-white">
            Learn<span className="text-primary-container">Loop</span>
          </span>
          <p className="text-xs text-on-surface-variant font-medium tracking-wide">Luminous Learning System</p>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-15">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-2xl bg-surface-container-high border border-white/5 text-primary aura-shadow float-animation">
            <Sparkles className="h-6 w-6 text-tertiary" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-geist font-extrabold text-white tracking-tight leading-tight">
            {isLogin ? "Welcome back to LearnLoop" : "Create your student account"}
          </h2>
          <p className="mt-3 text-center text-sm text-on-surface-variant">
            {isLogin ? "Or " : "Already registered? "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="font-semibold text-primary hover:text-primary-container hover:underline cursor-pointer transition-colors"
            >
              {isLogin ? "sign up for a new account" : "sign in to your dashboard"}
            </button>
          </p>
        </motion.div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-15">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="glass-panel py-8 px-6 sm:px-10 rounded-3xl relative overflow-hidden"
        >
          <div className="glass-reflection absolute inset-0 pointer-events-none" />

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 bg-error-container/20 border-l-4 border-error p-4 text-xs text-error rounded-r font-medium"
              id="auth-error"
            >
              {error}
            </motion.div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant" htmlFor="reg-name">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-1 flex items-center pointer-events-none">
                    <User className="h-4.5 w-4.5 text-on-surface-variant" />
                  </div>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="E.g. Lathika S K"
                    className="block w-full pl-8 bg-transparent border-b border-outline-variant/60 py-2.5 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3.5 focus:bg-surface-container-low/55 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant" htmlFor="login-email">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-1 flex items-center pointer-events-none">
                  <Mail className="h-4.5 w-4.5 text-on-surface-variant" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="block w-full pl-8 bg-transparent border-b border-outline-variant/60 py-2.5 text-on-surface text-sm focus:outline-none focus:border-tertiary focus:rounded-xl focus:px-3.5 focus:bg-surface-container-low/55 focus:ring-1 focus:ring-tertiary/40 transition-all duration-300"
                />
              </div>
              <p className="mt-2 text-[11px] text-on-surface-variant/70 leading-normal">
                Tip: Enter any email for testing. We pre-filled the provided default.
              </p>
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <label className="block text-xs font-geist font-bold uppercase tracking-wider text-on-surface-variant">
                  Select Platform Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("student")}
                    className={`flex items-center justify-center px-4 py-2.5 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      role === "student"
                        ? "bg-secondary-container/30 border-secondary text-secondary shadow-lg shadow-secondary/10"
                        : "bg-surface-container/30 border-white/5 text-on-surface-variant hover:bg-surface-container-high/40 hover:text-white"
                    }`}
                  >
                    <User className="h-4 w-4 mr-1.5" />
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("instructor")}
                    className={`flex items-center justify-center px-4 py-2.5 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      role === "instructor"
                        ? "bg-secondary-container/30 border-secondary text-secondary shadow-lg shadow-secondary/10"
                        : "bg-surface-container/30 border-white/5 text-on-surface-variant hover:bg-surface-container-high/40 hover:text-white"
                    }`}
                  >
                    <Shield className="h-4 w-4 mr-1.5" />
                    Instructor
                  </button>
                </div>
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                id="auth-submit-btn"
                className="w-full flex justify-center py-3 px-4 rounded-xl shadow-lg shadow-primary/10 text-xs font-geist font-bold uppercase tracking-wider text-on-primary bg-gradient-to-r from-primary to-secondary hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center gap-1.5 justify-center">
                    <span className="animate-spin h-3.5 w-3.5 border-2 border-surface border-t-transparent rounded-full" />
                    Verifying Credentials...
                  </span>
                ) : isLogin ? (
                  <span className="flex items-center gap-1.5">
                    <LogIn className="h-4 w-4 text-surface" /> Enter Workspace
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <UserPlus className="h-4 w-4 text-surface" /> Register & Access
                  </span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 flex flex-col gap-3 rounded-2xl bg-surface-container-low/40 p-4">
            <h4 className="text-[10px] font-geist font-bold uppercase text-tertiary tracking-widest flex items-center gap-1.5">
              <Award className="h-4 w-4 text-tertiary" /> Platform Objectives
            </h4>
            <p className="text-[11px] text-on-surface-variant flex items-center gap-2">
              <span className="text-secondary">●</span> Centralized course catalog & modular completion certificates
            </p>
            <p className="text-[11px] text-on-surface-variant flex items-center gap-2">
              <span className="text-secondary">●</span> AI study assistant & custom exam generator
            </p>
            <p className="text-[11px] text-on-surface-variant flex items-center gap-2">
              <span className="text-secondary">●</span> Collaborative peer forums & gamified task lists
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
