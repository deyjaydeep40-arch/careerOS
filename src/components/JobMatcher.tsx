/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, Target, AlertCircle, CheckCircle2, RefreshCw, FileText, ArrowRight } from "lucide-react";
import { Resume, ATSMatchResult } from "../types";

interface JobMatcherProps {
  resumes: Resume[];
  onScanResume: (resumeId: string, jobTitle: string, company: string, jobDescription: string) => Promise<ATSMatchResult>;
  recentMatches: ATSMatchResult[];
  prefilledCompany?: string;
  prefilledTitle?: string;
  prefilledDesc?: string;
}

export default function JobMatcher({ 
  resumes, 
  onScanResume, 
  recentMatches,
  prefilledCompany = "",
  prefilledTitle = "",
  prefilledDesc = ""
}: JobMatcherProps) {
  const [selectedResumeId, setSelectedResumeId] = useState<string>(resumes[0]?.id || "");
  const [jobTitle, setJobTitle] = useState(prefilledTitle);
  const [company, setCompany] = useState(prefilledCompany);
  const [jobDescription, setJobDescription] = useState(prefilledDesc);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<ATSMatchResult | null>(null);

  React.useEffect(() => {
    if (prefilledCompany) setCompany(prefilledCompany);
    if (prefilledTitle) setJobTitle(prefilledTitle);
    if (prefilledDesc) setJobDescription(prefilledDesc);
  }, [prefilledCompany, prefilledTitle, prefilledDesc]);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResumeId) {
      setScanError("Please build or select a resume first in the Resume Builder tab.");
      return;
    }
    if (!jobDescription.trim()) {
      setScanError("Please paste a job description to score against.");
      return;
    }

    setIsScanning(true);
    setScanError(null);

    try {
      const result = await onScanResume(selectedResumeId, jobTitle, company, jobDescription);
      setCurrentResult(result);
    } catch (err: any) {
      setScanError(err.message || "Failed to analyze resume. Please verify your connection.");
    } finally {
      setIsScanning(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/30 bg-emerald-950/20";
    if (score >= 60) return "text-amber-400 border-amber-500/30 bg-amber-950/20";
    return "text-red-400 border-red-500/30 bg-red-950/20";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          ATS Job Match Scanner <Target className="w-5.5 h-5.5 text-purple-400" />
        </h1>
        <p className="text-slate-400 text-sm font-light">
          Compare your custom resume draft against a target company description. Optimize terms using AI feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT PANEL: Paste & Submit Form (col-span-5) */}
        <form onSubmit={handleScan} className="lg:col-span-5 space-y-6 bg-slate-900/40 border border-slate-900 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-400" /> Scanner Parameters
          </h3>

          {scanError && (
            <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <p className="text-xs text-red-300 leading-relaxed">{scanError}</p>
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-500 font-semibold mb-2">1. Select Saved Resume</label>
            {resumes.length === 0 ? (
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 text-xs text-slate-500">
                No resumes found. Please go to the <span className="text-indigo-400 font-semibold">Resume Builder</span> first to draft one!
              </div>
            ) : (
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-white outline-none transition cursor-pointer"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 font-semibold mb-1">Company (Optional)</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white outline-none"
                placeholder="e.g. Stripe"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 font-semibold mb-1">Role Title (Optional)</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white outline-none"
                placeholder="e.g. Junior SWE"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-500 font-semibold mb-2">2. Paste Target Job Description</label>
            <textarea
              rows={10}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-xs text-white focus:border-indigo-500 outline-none transition resize-none leading-relaxed"
              placeholder="Paste the full job responsibilities, skills, or expectations details..."
            />
          </div>

          <button
            type="submit"
            disabled={isScanning || resumes.length === 0}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/15"
          >
            {isScanning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Scanning with AI...
              </>
            ) : (
              <>
                Analyze Resume Match <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* RIGHT PANEL: Scanner Results View (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          {isScanning && (
            <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4 animate-pulse">
              <div className="w-12 h-12 rounded-full bg-indigo-950/50 flex items-center justify-center text-indigo-400">
                <RefreshCw className="w-6 h-6 animate-spin" />
              </div>
              <h4 className="text-white font-semibold text-base">AI is analyzing keyword density...</h4>
              <p className="text-slate-500 text-xs max-w-sm">
                Parsing educational profiles, extracting core engineering stacks, and mapping conceptual project similarities. Please wait 3-5 seconds.
              </p>
            </div>
          )}

          {!isScanning && !currentResult && (
            <div className="bg-slate-900/20 border border-slate-900 border-dashed rounded-2xl p-16 text-center flex flex-col items-center justify-center space-y-3">
              <Target className="w-12 h-12 text-slate-700" />
              <h4 className="text-slate-400 font-semibold text-sm">No Scan Active</h4>
              <p className="text-slate-500 text-xs max-w-xs">
                Draft your metrics, paste the role description on the left, and trigger your AI optimization feedback.
              </p>
            </div>
          )}

          {!isScanning && currentResult && (
            <div className="space-y-6 animate-fade-in">
              {/* Score summary panel */}
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400">Compatibility analysis</span>
                  <h3 className="text-lg font-bold text-white leading-tight">
                    {currentResult.jobTitle} position at {currentResult.company}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Scanned against: <span className="text-slate-300 italic">{currentResult.resumeTitle}</span>
                  </p>
                </div>
                
                {/* Score badge circle */}
                <div className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center shadow-lg ${getScoreColor(currentResult.matchScore)}`}>
                  <span className="text-3xl font-extrabold">{currentResult.matchScore}%</span>
                  <span className="text-[9px] uppercase tracking-widest font-bold opacity-80">ATS score</span>
                </div>
              </div>

              {/* Keyword distribution grids */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Matches */}
                <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" /> Matched Keywords ({currentResult.keywordAnalysis.matchedKeywords.length})
                  </h4>
                  {currentResult.keywordAnalysis.matchedKeywords.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No direct matches identified yet.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {currentResult.keywordAnalysis.matchedKeywords.map((k) => (
                        <span key={k} className="px-2 py-0.5 bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 text-[10px] font-mono rounded">
                          {k}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Missing */}
                <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-red-400">
                    <AlertCircle className="w-4 h-4 shrink-0" /> Missing Terms ({currentResult.keywordAnalysis.missingKeywords.length})
                  </h4>
                  {currentResult.keywordAnalysis.missingKeywords.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Excellent! No major keyword missing gap.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {currentResult.keywordAnalysis.missingKeywords.map((k) => (
                        <span key={k} className="px-2 py-0.5 bg-red-950/20 text-red-400 border border-red-900/30 text-[10px] font-mono rounded">
                          {k}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Actionable Suggestions */}
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Actionable Resume Bullet Revisions
                </h4>
                <div className="space-y-3">
                  {currentResult.suggestions.map((s, idx) => (
                    <div key={idx} className="flex gap-3 text-xs leading-relaxed text-slate-300 bg-slate-950/20 border border-slate-850 p-3 rounded-xl">
                      <div className="w-5 h-5 rounded-md shrink-0 bg-indigo-950 text-indigo-400 border border-indigo-900/40 flex items-center justify-center text-[10px] font-bold">
                        {idx + 1}
                      </div>
                      <p className="text-slate-300 font-sans">{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* History index, only if recent matches exist */}
          {recentMatches.length > 0 && (
            <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recent Scan Log</h4>
              <div className="divide-y divide-slate-850/60 text-xs">
                {recentMatches.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => setCurrentResult(m)}
                    className="py-3 flex items-center justify-between cursor-pointer group hover:bg-slate-850/10 px-2 rounded-lg transition"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-white truncate">{m.jobTitle} @ {m.company}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                        Scanned {new Date(m.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-indigo-400 bg-indigo-950/20 border border-indigo-900/20 px-2 py-0.5 rounded ml-4 group-hover:bg-indigo-600 group-hover:text-white transition">
                      {m.matchScore}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
