/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, HelpCircle, CheckCircle2, ChevronRight, AlertCircle, RefreshCw, Star, Play, Send, Check } from "lucide-react";
import { Resume, InterviewPrepSession, InterviewQuestion } from "../types";

interface InterviewPrepProps {
  resumes: Resume[];
  sessions: InterviewPrepSession[];
  onCreateSession: (resumeId: string, role: string, company: string, jobDescription: string) => Promise<InterviewPrepSession>;
  onGradeAnswer: (sessionId: string, questionId: string, userAnswer: string) => Promise<InterviewQuestion>;
}

export default function InterviewPrep({ resumes, sessions, onCreateSession, onGradeAnswer }: InterviewPrepProps) {
  // New session parameters
  const [selectedResumeId, setSelectedResumeId] = useState<string>(resumes[0]?.id || "");
  const [targetRole, setTargetRole] = useState("");
  const [targetCompany, setTargetCompany] = useState("");
  const [targetJobDesc, setTargetJobDesc] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Active session workspace
  const [activeSession, setActiveSession] = useState<InterviewPrepSession | null>(null);
  const [activeQuestionId, setActiveQuestionId] = useState<string>("");
  const [userAnswerInput, setUserAnswerInput] = useState("");
  const [isGrading, setIsGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole || !targetCompany) {
      setGenError("Please enter both target role and company.");
      return;
    }

    setIsGenerating(true);
    setGenError(null);

    try {
      const session = await onCreateSession(selectedResumeId, targetRole, targetCompany, targetJobDesc);
      setActiveSession(session);
      if (session.questions.length > 0) {
        setActiveQuestionId(session.questions[0].id);
        setUserAnswerInput(session.questions[0].userAnswer || "");
      }
    } catch (err: any) {
      setGenError(err.message || "Failed to generate questions. Verify key configuration.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectSession = (session: InterviewPrepSession) => {
    setActiveSession(session);
    if (session.questions.length > 0) {
      // Find first un-answered or default to first
      const unanswered = session.questions.find(q => !q.userAnswer);
      const activeQ = unanswered || session.questions[0];
      setActiveQuestionId(activeQ.id);
      setUserAnswerInput(activeQ.userAnswer || "");
    }
  };

  const handleSelectQuestion = (questionId: string) => {
    if (!activeSession) return;
    const q = activeSession.questions.find(quest => quest.id === questionId);
    setActiveQuestionId(questionId);
    setUserAnswerInput(q?.userAnswer || "");
    setGradeError(null);
  };

  const handleGrade = async () => {
    if (!activeSession || !activeQuestionId || !userAnswerInput.trim()) {
      setGradeError("Please type out a response first.");
      return;
    }

    setIsGrading(true);
    setGradeError(null);

    try {
      const gradedQuestion = await onGradeAnswer(activeSession.id, activeQuestionId, userAnswerInput);
      
      // Update local state smoothly
      const updatedQuestions = activeSession.questions.map(q => 
        q.id === activeQuestionId ? gradedQuestion : q
      );

      setActiveSession(prev => prev ? {
        ...prev,
        questions: updatedQuestions
      } : null);

    } catch (err: any) {
      setGradeError(err.message || "Grading failed. Try resubmitting.");
    } finally {
      setIsGrading(false);
    }
  };

  // Get score pill colors
  const getScoreColor = (score: number) => {
    if (!score) return "text-slate-500 border-slate-800 bg-slate-950/20";
    if (score >= 80) return "text-emerald-400 border-emerald-500/30 bg-emerald-950/10";
    if (score >= 60) return "text-amber-400 border-amber-500/30 bg-amber-950/10";
    return "text-red-400 border-red-500/30 bg-red-950/10";
  };

  const activeQuestion = activeSession?.questions.find(q => q.id === activeQuestionId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          AI Interview Coach <Sparkles className="w-5.5 h-5.5 text-pink-400" />
        </h1>
        <p className="text-slate-400 text-sm font-light">
          Generate realistic technical, behavioral, and resume questions. Submit your answers and get scored on completeness.
        </p>
      </div>

      {!activeSession ? (
        // NO ACTIVE WORKSPACE VIEW: List active or create new
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Create Form Column (col-span-5) */}
          <form onSubmit={handleStartSession} className="lg:col-span-5 space-y-5 bg-slate-900/40 border border-slate-900 rounded-2xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-pink-400" /> Start Custom Prep
            </h3>

            {genError && (
              <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <p className="text-xs text-red-300 leading-relaxed">{genError}</p>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-500 font-semibold mb-2">Configure Resume Core Context</label>
              {resumes.length === 0 ? (
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 text-xs text-slate-500">
                  No resumes built. Using generalized context instead.
                </div>
              ) : (
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-white cursor-pointer"
                >
                  <option value="">No Resume (General Questions)</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>{r.title}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-500 font-semibold mb-1">Target Company</label>
                <input
                  type="text"
                  required
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:border-pink-500 outline-none transition"
                  placeholder="e.g. Stripe"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 font-semibold mb-1">Target Role</label>
                <input
                  type="text"
                  required
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:border-pink-500 outline-none transition"
                  placeholder="e.g. Associate SWE"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold mb-2">Job Description / Scope (Optional)</label>
              <textarea
                rows={5}
                value={targetJobDesc}
                onChange={(e) => setTargetJobDesc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-pink-500 transition resize-none leading-relaxed"
                placeholder="Paste responsibilities to trigger highly bespoke technical questions..."
              />
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Generating Mock Session...
                </>
              ) : (
                <>
                  Generate Interview Session <Play className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Past Sessions List Column (col-span-7) */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Saved Prep Modules</h3>
            
            {sessions.length === 0 ? (
              <div className="bg-slate-900/10 border border-dashed border-slate-850 rounded-2xl p-16 text-center flex flex-col items-center justify-center space-y-3">
                <HelpCircle className="w-12 h-12 text-slate-750" />
                <h4 className="text-slate-400 font-semibold text-sm">No Active Preparations</h4>
                <p className="text-slate-500 text-xs max-w-xs">
                  Construct your first module on the left. AI will formulate 4 high-fidelity role-based interview queries.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sessions.map((sess) => {
                  const completedCount = sess.questions.filter(q => q.userAnswer && q.score > 0).length;
                  const avgScore = completedCount > 0 
                    ? Math.round(sess.questions.reduce((acc, curr) => acc + (curr.score || 0), 0) / sess.questions.length)
                    : 0;

                  return (
                    <div
                      key={sess.id}
                      onClick={() => handleSelectSession(sess)}
                      className="bg-slate-900/40 border border-slate-900 hover:border-indigo-500/25 rounded-2xl p-5 cursor-pointer transition flex flex-col justify-between hover:scale-[1.01] duration-200"
                    >
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono uppercase text-indigo-400 tracking-wider">Practice session</span>
                        <h4 className="font-bold text-white text-sm line-clamp-1">{sess.role}</h4>
                        <p className="text-xs text-slate-400">{sess.company}</p>
                      </div>

                      <div className="mt-5 space-y-2.5 border-t border-slate-850/60 pt-3">
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="font-medium font-sans">Completion: {completedCount}/{sess.questions.length} Questions</span>
                          <span className="font-mono font-bold text-pink-400">{Math.round((completedCount / sess.questions.length) * 100)}%</span>
                        </div>
                        <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                          <div 
                            className="bg-pink-500 h-full transition-all duration-300" 
                            style={{ width: `${(completedCount / sess.questions.length) * 100}%` }}
                          />
                        </div>
                        {completedCount > 0 && (
                          <div className="flex justify-end">
                            <span className="text-[10px] font-bold text-emerald-400 font-mono">
                              Average Score: {avgScore}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      ) : (
        // ACTIVE PREPARATION BOARD / WORKSPACE
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Question Navigator Left Panel (col-span-4) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setActiveSession(null)}
                className="text-xs font-semibold text-slate-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
              >
                &larr; Back to Sessions
              </button>
              <span className="text-[10px] bg-slate-900 border border-slate-850 text-slate-400 font-mono px-2 py-0.5 rounded">
                Active
              </span>
            </div>

            <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4 space-y-3">
              <div className="pb-3 border-b border-slate-850 space-y-2.5">
                <div>
                  <h3 className="font-bold text-white text-sm truncate">{activeSession.role}</h3>
                  <p className="text-xs text-slate-400">{activeSession.company}</p>
                </div>

                {/* Active Session Progress Bar */}
                {(() => {
                  const completedActiveCount = activeSession.questions.filter(q => q.userAnswer && q.score > 0).length;
                  const totalActiveCount = activeSession.questions.length;
                  const activePercent = totalActiveCount > 0 ? Math.round((completedActiveCount / totalActiveCount) * 100) : 0;
                  return (
                    <div className="space-y-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-slate-850/40">
                      <div className="flex justify-between items-center text-[9px] font-bold text-slate-500">
                        <span>PREP COMPLETED</span>
                        <span className="text-pink-400 font-mono font-bold">{activePercent}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-pink-500 h-full transition-all duration-300" 
                          style={{ width: `${activePercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="space-y-2.5 pt-2">
                {activeSession.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    onClick={() => handleSelectQuestion(q.id)}
                    className={`p-3 rounded-xl border text-xs text-left cursor-pointer transition flex items-center justify-between gap-3 ${
                      activeQuestionId === q.id
                        ? "bg-indigo-950/40 border-indigo-500 text-indigo-300"
                        : "bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-500 uppercase text-[9px] tracking-wider mb-1">
                        Question {idx + 1} • {q.category}
                      </p>
                      <p className={`truncate ${activeQuestionId === q.id ? "text-indigo-200" : "text-slate-300"}`}>
                        {q.question}
                      </p>
                    </div>
                    {q.userAnswer && q.score > 0 ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {q.score >= 60 ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-500 animate-pulse" />
                        )}
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono shrink-0 ${
                          q.score >= 60 ? "text-emerald-400 bg-emerald-950/20" : "text-rose-400 bg-rose-950/20"
                        }`}>
                          {q.score}%
                        </span>
                      </div>
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Focused Question Editor Right Panel (col-span-8) */}
          <div className="lg:col-span-8 space-y-6">
            {activeQuestion ? (
              <div className="space-y-6 animate-fade-in">
                
                {/* Question Details header */}
                <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 bg-indigo-950/50 text-indigo-400 border border-indigo-900/30 rounded text-[9px] uppercase font-bold tracking-widest font-mono">
                      {activeQuestion.category} Question
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed">
                    "{activeQuestion.question}"
                  </h3>
                </div>

                {/* Question Strategy Checklist */}
                <div className="p-4 bg-indigo-950/10 border border-indigo-900/20 rounded-xl space-y-1.5">
                  <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> High-impact answering strategy
                  </h4>
                  <p className="text-xs text-slate-400 whitespace-pre-line leading-relaxed">
                    {activeQuestion.answerSuggestion}
                  </p>
                </div>

                {/* Grade error banner */}
                {gradeError && (
                  <div className="bg-red-950/20 border border-red-900/30 rounded-xl p-4 text-xs text-red-300 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                    <p>{gradeError}</p>
                  </div>
                )}

                {/* Answer box */}
                <div className="space-y-3">
                  <label className="block text-xs text-slate-500 font-semibold">Your Formulated Response</label>
                  <textarea
                    rows={8}
                    value={userAnswerInput}
                    onChange={(e) => setUserAnswerInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-850 focus:border-indigo-500 rounded-2xl px-4 py-3 text-sm text-white outline-none leading-relaxed transition resize-none"
                    placeholder="Structure your answer clearly. If technical, elaborate on tools, frameworks, metrics or logic. If behavioral, use the STAR format (Situation, Task, Action, Result)..."
                  />
                  
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-slate-500 font-mono">
                      Word Count: {userAnswerInput.trim() ? userAnswerInput.trim().split(/\s+/).length : 0} words
                    </p>
                    <button
                      onClick={handleGrade}
                      disabled={isGrading || !userAnswerInput.trim()}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-md shadow-indigo-500/10"
                    >
                      {isGrading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Assessing with AI...
                        </>
                      ) : (
                        <>
                          Grade Answer <Send className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* AI Review Score feedback panel, only if graded */}
                {activeQuestion.score > 0 && activeQuestion.aiFeedback && (
                  <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-4 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-slate-850/60 pb-3">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Interviewer Evaluation</h4>
                      <div className="flex items-center gap-3">
                        {activeQuestion.score >= 60 ? (
                          <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 uppercase tracking-wide">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Accepted
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-[11px] font-bold text-rose-400 uppercase tracking-wide">
                            <AlertCircle className="w-3.5 h-3.5 text-rose-400 animate-pulse" /> Try Again
                          </span>
                        )}
                        <div className={`px-2.5 py-0.5 rounded border text-[11px] font-bold font-mono ${getScoreColor(activeQuestion.score)}`}>
                          Score: {activeQuestion.score}/100
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-xs text-slate-300 leading-relaxed space-y-2">
                      <p className="text-slate-400 font-medium">Interviewer Feedback:</p>
                      <p className="bg-slate-950/20 border border-slate-850/60 p-4 rounded-xl text-slate-300">
                        {activeQuestion.aiFeedback}
                      </p>
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-slate-900/20 border border-dashed border-slate-900 rounded-2xl p-16 text-center text-slate-500">
                Select a question from the left index panel to formulate your answer.
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
