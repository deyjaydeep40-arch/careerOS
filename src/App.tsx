/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Sparkles, LayoutDashboard, FileText, Target, HelpCircle, Briefcase, Settings as SettingsIcon, LogOut, ArrowRight, UserPlus, LogIn, RefreshCw, AlertCircle, Compass } from "lucide-react";

import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import ResumeBuilder from "./components/ResumeBuilder";
import JobMatcher from "./components/JobMatcher";
import InterviewPrep from "./components/InterviewPrep";
import JobTracker from "./components/JobTracker";
import JobFinder from "./components/JobFinder";
import Settings from "./components/Settings";
import CheckoutModal from "./components/CheckoutModal";

import { User, Resume, JobApplication, InterviewPrepSession, DashboardStats, ATSMatchResult } from "./types";

export default function App() {
  // Authentication & Navigation
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isInitializing, setIsInitializing] = useState(true);

  // Pro Subscription status
  const [isPro, setIsPro] = useState<boolean>(() => {
    return localStorage.getItem("career_os_is_pro") === "true";
  });
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Auth form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // App Core Data
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [sessions, setSessions] = useState<InterviewPrepSession[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentMatches, setRecentMatches] = useState<ATSMatchResult[]>([]);

  // Modals inside tabs
  const [isTrackerAddModalOpen, setIsTrackerAddModalOpen] = useState(false);

  // Prefilled states from Job Finder board
  const [prefilledCompany, setPrefilledCompany] = useState("");
  const [prefilledTitle, setPrefilledTitle] = useState("");
  const [prefilledDesc, setPrefilledDesc] = useState("");

  // Fetch initial auth session on load
  useEffect(() => {
    checkAuthSession();
  }, []);

  // Sync active tab with browser popstate (native browser Back button and swipe gestures on laptops)
  useEffect(() => {
    if (!user) return;
    const currentHistoryState = window.history.state;
    if (!currentHistoryState || currentHistoryState.tab !== activeTab) {
      window.history.pushState({ tab: activeTab }, "", "");
    }
  }, [activeTab, user]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state && typeof event.state.tab === "string") {
        setActiveTab(event.state.tab);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const getHeaders = (extra: Record<string, string> = {}) => {
    const token = localStorage.getItem("career_os_token");
    const headers: Record<string, string> = { ...extra };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  };

  const checkAuthSession = async () => {
    try {
      const token = localStorage.getItem("career_os_token");
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch("/api/auth/me", { headers });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        await refreshAllData();
      }
    } catch (err) {
      console.log("No active session.");
    } finally {
      setIsInitializing(false);
    }
  };

  const refreshAllData = async () => {
    try {
      const headers = getHeaders();
      const [resumesRes, appsRes, sessionsRes, statsRes] = await Promise.all([
        fetch("/api/resumes", { headers }),
        fetch("/api/jobs", { headers }),
        fetch("/api/interview/sessions", { headers }),
        fetch("/api/analytics", { headers })
      ]);

      if (resumesRes.ok) {
        const resumesData = await resumesRes.json();
        setResumes(resumesData);
      }
      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(appsData);
      }
      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json();
        setSessions(sessionsData);
      }
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsAuthLoading(true);

    const url = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const body = authMode === 'login' 
      ? { email, password } 
      : { email, password, name, targetRole };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || errData.message || 'Authentication failed');
      }

      const data = await res.json();
      setUser(data.user);
      if (data.token) {
        localStorage.setItem("career_os_token", data.token);
      }
      setIsAuthModalOpen(false);
      
      // Clear forms
      setEmail("");
      setPassword("");
      setName("");
      setTargetRole("");

      await refreshAllData();
      setActiveTab("dashboard");

    } catch (err: any) {
      setAuthError(err.message || 'Internal connection failure');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    setUser(null);
    setResumes([]);
    setApplications([]);
    setSessions([]);
    setStats(null);
    setRecentMatches([]);
    setActiveTab("dashboard");
    localStorage.removeItem("career_os_token");
    // Simple backend clear or just client-side drop
    await fetch("/api/auth/login", { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: "logout" }) 
    }).catch(() => {});
  };

  // Resume builder action
  const handleSaveResume = async (updatedResume: Resume) => {
    try {
      const hasId = updatedResume.id && updatedResume.id !== "";
      const url = hasId ? `/api/resumes/${updatedResume.id}` : "/api/resumes";
      const method = hasId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: getHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(updatedResume)
      });
      if (!res.ok) throw new Error("Could not save resume");
      
      await refreshAllData();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // ATS scanner action
  const handleScanResume = async (resumeId: string, jobTitle: string, company: string, jobDescription: string) => {
    try {
      const res = await fetch("/api/jobs/match", {
        method: 'POST',
        headers: getHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ resumeId, jobTitle, company, jobDescription })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to scan compatibility terms");
      }
      const matchResult: ATSMatchResult = await res.json();
      
      // Keep match outcomes in memory
      setRecentMatches(prev => [matchResult, ...prev]);
      await refreshAllData();
      return matchResult;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // Interview Session Generation action
  const handleCreateInterviewSession = async (resumeId: string, role: string, company: string, jobDescription: string) => {
    try {
      const res = await fetch("/api/interview/prep", {
        method: 'POST',
        headers: getHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ resumeId, role, company, jobDescription })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Could not generate interview prep modules");
      }
      const session = await res.json();
      await refreshAllData();
      return session;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // Interview grading action
  const handleGradeAnswer = async (sessionId: string, questionId: string, userAnswer: string) => {
    try {
      const res = await fetch("/api/interview/grade", {
        method: 'POST',
        headers: getHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ sessionId, questionId, userAnswer })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Grading request failed");
      }
      const gradedQuestion = await res.json();
      await refreshAllData();
      return gradedQuestion;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  // Application pipeline additions
  const handleAddApplication = async (newApp: Omit<JobApplication, "id" | "userId" | "createdAt">) => {
    try {
      const res = await fetch("/api/jobs", {
        method: 'POST',
        headers: getHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newApp)
      });
      if (!res.ok) throw new Error("Tracker application failed to save");
      await refreshAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Application Pipeline updates (handles status, notes, salary, etc.)
  const handleUpdateApplication = async (id: string, fieldsOrStatus: any) => {
    try {
      const payload = typeof fieldsOrStatus === "string" ? { status: fieldsOrStatus } : fieldsOrStatus;
      const res = await fetch(`/api/jobs/${id}`, {
        method: "PUT",
        headers: getHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Could not update position");
      await refreshAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Application Pipeline deletion
  const handleDeleteApplication = async (id: string) => {
    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (!res.ok) throw new Error("Failed deleting tracker item");
      await refreshAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (profileName: string, profileRole: string) => {
    if (!user) return;
    try {
      // Simulate profile updates via server
      const res = await fetch("/api/auth/register", {
        method: 'POST',
        headers: getHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: user.email, name: profileName, role: profileRole, isUpdate: true })
      });
      if (res.ok) {
        const updated = await res.json();
        setUser(updated.user);
        await refreshAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleNavigateFromFinder = (tab: string, state?: any) => {
    if (state) {
      setPrefilledCompany(state.prefilledCompany || "");
      setPrefilledTitle(state.prefilledTitle || "");
      setPrefilledDesc(state.prefilledDesc || "");
    }
    setActiveTab(tab);
  };

  // Initializing screen Loader
  if (isInitializing) {
    return (
      <div className="bg-slate-950 min-h-screen flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-xl">
          <Sparkles className="w-6 h-6 text-white animate-pulse" />
        </div>
        <p className="text-slate-500 text-xs font-mono animate-pulse">Initializing Career OS environment container...</p>
      </div>
    );
  }

  // Marketing Landing view if not authenticated
  if (!user) {
    return (
      <div className="relative">
        <LandingPage
          onGetStarted={() => {
            setAuthMode('register');
            setIsAuthModalOpen(true);
          }}
          onLoginClick={() => {
            setAuthMode('login');
            setIsAuthModalOpen(true);
          }}
          onProUpgradeClick={() => {
            setIsCheckoutOpen(true);
          }}
        />

        {/* AUTH DIALOG MODAL */}
        {isAuthModalOpen && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-850 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl relative animate-fade-in">
              <button
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-4 right-4 text-slate-500 hover:text-white font-mono text-sm cursor-pointer"
              >
                ✕
              </button>

              <div className="text-center space-y-1.5">
                <div className="inline-flex w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-900 text-indigo-400 items-center justify-center mb-2">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">
                  {authMode === 'login' ? "Welcome back to Career OS" : "Kickstart your technical career"}
                </h3>
                <p className="text-xs text-slate-400 font-light">
                  {authMode === 'login' ? "Access your resumes, matching histories, and trackers." : "Sign up in seconds. Setup is fully automated."}
                </p>
              </div>

              {authError && (
                <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-3 flex items-start gap-2.5 text-xs text-red-300">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <p>{authError}</p>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs">
                {authMode === 'register' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-semibold mb-1">Your Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white outline-none"
                        placeholder="e.g. Alex Rivera"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-semibold mb-1">Target Developer Role</label>
                      <input
                        type="text"
                        required
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white outline-none"
                        placeholder="e.g. Frontend Intern"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Email address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-white outline-none"
                    placeholder="deyjaydeep40@gmail.com"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Secure Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-white outline-none"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isAuthLoading}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isAuthLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Working...
                    </>
                  ) : authMode === 'login' ? (
                    <>
                      Sign In Account <LogIn className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Register Workspace <UserPlus className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="text-center pt-2 border-t border-slate-850 text-xs text-slate-500">
                {authMode === 'login' ? (
                  <p>
                    Don't have an account?{" "}
                    <button
                      onClick={() => {
                        setAuthMode('register');
                        setAuthError(null);
                      }}
                      className="text-indigo-400 font-semibold hover:underline cursor-pointer"
                    >
                      Sign Up Free
                    </button>
                  </p>
                ) : (
                  <p>
                    Already registered?{" "}
                    <button
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError(null);
                      }}
                      className="text-indigo-400 font-semibold hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Logged-in Core App Shell Layout
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row print:bg-white print:text-slate-800">
      
      {/* SIDEBAR NAVIGATION (Hidden when printing resume docs) */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-900 bg-slate-950 shrink-0 print:hidden flex flex-row md:flex-col justify-between md:justify-start">
        
        {/* Top brand header */}
        <div className="p-4 sm:p-6 flex items-center space-x-2 border-b border-slate-900/40 w-full justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-md">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold font-sans tracking-tight text-white text-sm sm:text-base leading-none">Career OS</span>
              {isPro && (
                <span className="mt-0.5 inline-block text-[8px] font-black uppercase text-pink-400 font-mono tracking-widest leading-none">
                  PRO MEMBER
                </span>
              )}
            </div>
          </div>
          
          <span className="hidden md:inline-block px-1.5 py-0.5 bg-indigo-950/40 text-[9px] font-mono font-bold border border-indigo-900/30 text-indigo-400 rounded">
            v1.0
          </span>
        </div>

        {/* Navigation list */}
        <nav className="flex flex-row md:flex-col gap-1.5 p-4 w-full overflow-x-auto md:overflow-visible text-xs font-semibold text-slate-400">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 md:w-full ${
              activeTab === "dashboard" ? "bg-slate-900 border border-slate-850 text-white shadow-sm" : "hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" /> Overview
          </button>

          <button
            onClick={() => setActiveTab("resume")}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 md:w-full ${
              activeTab === "resume" ? "bg-slate-900 border border-slate-850 text-white shadow-sm" : "hover:text-white"
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" /> Resume Editor
          </button>

          <button
            onClick={() => setActiveTab("matcher")}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 md:w-full ${
              activeTab === "matcher" ? "bg-slate-900 border border-slate-850 text-white shadow-sm" : "hover:text-white"
            }`}
          >
            <Target className="w-4 h-4 shrink-0" /> ATS Matcher
          </button>

          <button
            onClick={() => setActiveTab("interview")}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 md:w-full ${
              activeTab === "interview" ? "bg-slate-900 border border-slate-850 text-white shadow-sm" : "hover:text-white"
            }`}
          >
            <HelpCircle className="w-4 h-4 shrink-0" /> Interview Prep
          </button>

          <button
            onClick={() => setActiveTab("finder")}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 md:w-full ${
              activeTab === "finder" ? "bg-slate-900 border border-slate-850 text-white shadow-sm" : "hover:text-white"
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" /> Job Board
          </button>

          <button
            onClick={() => setActiveTab("tracker")}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 md:w-full ${
              activeTab === "tracker" ? "bg-slate-900 border border-slate-850 text-white shadow-sm" : "hover:text-white"
            }`}
          >
            <Briefcase className="w-4 h-4 shrink-0" /> Tracker Pipeline
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition cursor-pointer shrink-0 md:w-full ${
              activeTab === "settings" ? "bg-slate-900 border border-slate-850 text-white shadow-sm" : "hover:text-white"
            }`}
          >
            <SettingsIcon className="w-4 h-4 shrink-0" /> Settings
          </button>
        </nav>

        {!isPro && (
          <div className="hidden md:block mx-4 my-3 p-3.5 bg-gradient-to-b from-indigo-950/40 to-purple-950/25 border border-indigo-500/20 rounded-xl space-y-2">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1 leading-none">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" /> Unlock Career Pro
            </p>
            <p className="text-[10px] text-slate-400 leading-relaxed font-light">
              Access answer-grading suggestion benchmarks and unlimited questions.
            </p>
            <button
              onClick={() => setIsCheckoutOpen(true)}
              className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold transition cursor-pointer flex items-center justify-center gap-1"
            >
              Upgrade to Pro &rarr;
            </button>
          </div>
        )}

        {/* Sidebar Footer User profile */}
        <div className="hidden md:flex mt-auto p-4 border-t border-slate-900/40 items-center justify-between gap-3 w-full">
          <div className="min-w-0">
            <p className="font-bold text-white text-xs truncate">{user.name || "Alex Rivera"}</p>
            <p className="text-[10px] text-slate-500 font-mono truncate">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-slate-600 hover:text-white transition cursor-pointer shrink-0"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </aside>

      {/* MAIN DISPLAY WORKSPACE SCREEN */}
      <main className="flex-1 bg-slate-950/50 overflow-y-auto relative print:bg-white print:p-0">
        
        {/* Header toolbar for mobile views, hidden when printing */}
        <div className="md:hidden flex items-center justify-between px-6 py-4 border-b border-slate-900 bg-slate-950 print:hidden">
          <span className="font-bold text-white uppercase text-xs tracking-wider">{activeTab} workspace</span>
          <button
            onClick={handleLogout}
            className="text-xs text-red-400 font-semibold cursor-pointer"
          >
            Logout
          </button>
        </div>

        {/* Breadcrumb / Back button at the top of the workspace for all sub-sections except overview */}
        {activeTab !== "dashboard" && (
          <div className="px-4 sm:px-6 lg:px-8 pt-6 pb-2 print:hidden animate-fade-in">
            <button
              onClick={() => setActiveTab("dashboard")}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-semibold transition cursor-pointer bg-slate-900/40 hover:bg-slate-900 border border-slate-850/60 hover:border-slate-800 px-3 py-1.5 rounded-xl shadow-md shadow-black/10"
            >
              &larr; Back to Dashboard Overview
            </button>
          </div>
        )}

        {/* CONDITIONAL PAGES RENDER CONTAINER */}
        <div className="print:p-0">
          
          {activeTab === "dashboard" && stats && (
            <Dashboard
              stats={stats}
              onNavigate={(tab) => setActiveTab(tab)}
              onAddJobClick={() => {
                setActiveTab("tracker");
                setIsTrackerAddModalOpen(true);
              }}
            />
          )}

          {activeTab === "resume" && (
            <ResumeBuilder
              initialResume={resumes[0] || null}
              onSaveResume={handleSaveResume}
            />
          )}

          {activeTab === "matcher" && (
            <JobMatcher
              resumes={resumes}
              onScanResume={handleScanResume}
              recentMatches={recentMatches}
              prefilledCompany={prefilledCompany}
              prefilledTitle={prefilledTitle}
              prefilledDesc={prefilledDesc}
            />
          )}

          {activeTab === "interview" && (
            <InterviewPrep
              resumes={resumes}
              sessions={sessions}
              onCreateSession={handleCreateInterviewSession}
              onGradeAnswer={handleGradeAnswer}
            />
          )}

          {activeTab === "finder" && (
            <JobFinder
              onAddApplication={handleAddApplication}
              onNavigateToTab={handleNavigateFromFinder}
              resumes={resumes}
            />
          )}

          {activeTab === "tracker" && (
            <JobTracker
              applications={applications}
              onAddApplication={handleAddApplication}
              onUpdateApplication={handleUpdateApplication}
              onDeleteApplication={handleDeleteApplication}
              isAddModalOpen={isTrackerAddModalOpen}
              setIsAddModalOpen={setIsTrackerAddModalOpen}
            />
          )}

          {activeTab === "settings" && (
            <Settings
              currentUser={user}
              onUpdateProfile={handleUpdateProfile}
              onLogout={handleLogout}
            />
          )}

        </div>

      </main>

      {/* GLOBAL CHECKOUT MODAL */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSuccess={() => {
          setIsPro(true);
          localStorage.setItem("career_os_is_pro", "true");
        }}
      />

    </div>
  );
}
