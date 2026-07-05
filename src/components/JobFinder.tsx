/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from "react";
import { 
  Search, 
  MapPin, 
  ExternalLink, 
  BookmarkPlus, 
  Compass, 
  Globe, 
  Sparkles, 
  HelpCircle, 
  ChevronRight, 
  Check, 
  Target, 
  RefreshCw 
} from "lucide-react";
import { JobApplication, Resume } from "../types";

interface JobFinderProps {
  onAddApplication: (app: Omit<JobApplication, "id" | "userId" | "createdAt">) => Promise<void>;
  onNavigateToTab: (tab: string, state?: any) => void;
  resumes: Resume[];
}

export default function JobFinder({ onAddApplication, onNavigateToTab, resumes }: JobFinderProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [locationTerm, setLocationTerm] = useState("");
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [selectedJobType, setSelectedJobType] = useState<string>("All");
  
  // Real-time fetched live job results
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLiveJobs = async (query: string, loc: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs/search?q=${encodeURIComponent(query)}&l=${encodeURIComponent(loc)}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
      }
    } catch (err) {
      console.error("Failed to fetch live job feeds:", err);
    } finally {
      setLoading(false);
    }
  };

  // Trigger initial feed pull
  useEffect(() => {
    fetchLiveJobs("", "");
  }, []);

  const handleFormSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLiveJobs(searchTerm, locationTerm);
  };

  // Client-side source type filter
  const filteredJobs = jobs.filter((job) => {
    const matchesType = selectedJobType === "All" || job.source === selectedJobType;
    return matchesType;
  });

  const handleSaveToPipeline = async (job: any) => {
    try {
      await onAddApplication({
        company: job.company,
        position: job.position,
        status: "Interested",
        location: job.location,
        salary: job.salary,
        url: job.url,
        notes: `Imported from Official ${job.source} live feed. Description:\n${job.description}`,
        appliedDate: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        history: [{ status: "Interested", date: new Date().toISOString() }]
      });
      setSavedJobIds((prev) => [...prev, job.id]);
    } catch (err) {
      console.error("Failed to auto-import job", err);
    }
  };

  // Direct search links
  const getOfficialSearchUrl = (site: string) => {
    const query = encodeURIComponent(`${searchTerm} ${locationTerm}`.trim() || "Software Developer");
    if (site === "LinkedIn") {
      return `https://www.linkedin.com/jobs/search/?keywords=${query}`;
    } else if (site === "Indeed") {
      return `https://www.indeed.com/jobs?q=${query}`;
    } else {
      return `https://www.glassdoor.com/Job/index.htm?keyword=${query}`;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in text-slate-100">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
          Live Job Board Explorer <Compass className="w-6 h-6 text-indigo-400" />
        </h1>
        <p className="text-slate-400 text-sm font-light">
          Pull live, active job listings directly from LinkedIn or Indeed via real-time search. Track metrics, test ATS compliance, and save to pipeline.
        </p>
      </div>

      {/* Advanced Official Portal Search Hub */}
      <form onSubmit={handleFormSearch} className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-450" /> Live Search Portal Generator
          </h3>
          <span className="text-[10px] bg-slate-950 border border-slate-855 text-slate-500 font-mono px-2 py-0.5 rounded">
            API Integrated
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white outline-none transition"
              placeholder="Search roles or technologies (e.g. React Developer, Stripe)..."
            />
          </div>
          
          <div className="md:col-span-4 relative">
            <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={locationTerm}
              onChange={(e) => setLocationTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white outline-none transition"
              placeholder="Location or 'Remote'..."
            />
          </div>

          <div className="md:col-span-3 flex gap-2">
            <select
              value={selectedJobType}
              onChange={(e) => setSelectedJobType(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-white cursor-pointer outline-none focus:border-indigo-500"
            >
              <option value="All">All Sources</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Indeed">Indeed</option>
              <option value="Glassdoor">Glassdoor</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-500/10 shrink-0"
            >
              {loading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                "Search"
              )}
            </button>
          </div>
        </div>

        {/* Dynamic official direct link buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-900 text-xs">
          <span className="text-slate-550 font-bold">Fallback launch direct:</span>
          
          <a
            href={getOfficialSearchUrl("LinkedIn")}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-[#0077b5]/10 border border-[#0077b5]/20 hover:bg-[#0077b5]/15 text-[#3ea4db] rounded-xl flex items-center gap-1.5 font-bold transition cursor-pointer shadow-sm"
          >
            LinkedIn Web <ExternalLink className="w-3 h-3" />
          </a>

          <a
            href={getOfficialSearchUrl("Indeed")}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-[#2164f3]/10 border border-[#2164f3]/20 hover:bg-[#2164f3]/15 text-[#5e8ff7] rounded-xl flex items-center gap-1.5 font-bold transition cursor-pointer shadow-sm"
          >
            Indeed Web <ExternalLink className="w-3 h-3" />
          </a>

          <a
            href={getOfficialSearchUrl("Glassdoor")}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-[#0caa41]/10 border border-[#0caa41]/20 hover:bg-[#0caa41]/15 text-[#33ca64] rounded-xl flex items-center gap-1.5 font-bold transition cursor-pointer shadow-sm"
          >
            Glassdoor Web <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </form>

      {/* Vetted Career Opportunities List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Primary Live Listings ({filteredJobs.length})
          </h3>
          <p className="text-[10px] text-slate-500 font-mono">Real-time synced from integrated portal feeds</p>
        </div>

        {loading ? (
          <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-24 text-center flex flex-col items-center justify-center space-y-4 animate-pulse">
            <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
            <h4 className="text-white font-semibold text-sm">Querying Live Official Portals...</h4>
            <p className="text-slate-500 text-xs max-w-xs leading-relaxed">
              We are dynamically loading active opportunities matching your keywords.
            </p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="bg-slate-900/10 border border-dashed border-slate-850 rounded-2xl p-16 text-center flex flex-col items-center justify-center space-y-3">
            <HelpCircle className="w-12 h-12 text-slate-800" />
            <h4 className="text-slate-400 font-semibold text-sm">No Active Listings Found</h4>
            <p className="text-slate-505 text-xs max-w-xs">
              Try adjusting your terms or query parameters to load live posts.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredJobs.map((job) => {
              const isSaved = savedJobIds.includes(job.id);
              
              return (
                <div
                  key={job.id}
                  className="bg-slate-900/40 border border-slate-900 hover:border-indigo-500/20 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 relative group overflow-hidden"
                >
                  <div className="space-y-3.5">
                    {/* Header line */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          job.source === "LinkedIn" 
                            ? "bg-[#0077b5]/10 text-[#49abe0] border border-[#0077b5]/20" 
                            : job.source === "Indeed"
                            ? "bg-[#2164f3]/10 text-[#6091f9] border border-[#2164f3]/20"
                            : "bg-[#0caa41]/10 text-[#2fcf61] border border-[#0caa41]/20"
                        }`}>
                          {job.source}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" /> {job.location}
                        </span>
                      </div>
                      
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-500 hover:text-white transition"
                        title={`View original posting on ${job.source}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>

                    {/* Job Details */}
                    <div>
                      <h4 className="font-bold text-white text-sm sm:text-base leading-snug group-hover:text-indigo-400 transition">
                        {job.position}
                      </h4>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">{job.company}</p>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                      {job.description}
                    </p>

                    {/* Skills pills */}
                    {job.skills && job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.skills.map((skill: string, sIdx: number) => (
                          <span key={sIdx} className="px-2 py-0.5 bg-slate-950 text-slate-500 border border-slate-850/60 rounded text-[9px] font-mono">
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions footer block */}
                  <div className="mt-6 pt-4 border-t border-slate-850/60 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950/20 px-2 py-0.5 rounded border border-indigo-900/30">
                      {job.salary || "Not specified"}
                    </span>

                    <div className="flex items-center gap-2">
                      {/* ATS Comparison button */}
                      <button
                        onClick={() => onNavigateToTab("matcher", { 
                          prefilledCompany: job.company, 
                          prefilledTitle: job.position, 
                          prefilledDesc: job.description 
                        })}
                        className="p-2 bg-slate-950 border border-slate-855 hover:border-slate-800 text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
                        title="Compare Resume (ATS Score)"
                      >
                        <Target className="w-4 h-4" />
                      </button>

                      {/* Track Offer button */}
                      <button
                        onClick={() => handleSaveToPipeline(job)}
                        disabled={isSaved}
                        className={`px-3 py-2 rounded-xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer shadow-md ${
                          isSaved
                            ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/40"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/5"
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Saved to Pipeline
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" /> Track Position
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
