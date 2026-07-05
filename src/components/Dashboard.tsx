/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import { Briefcase, Target, HelpCircle, Calendar, Sparkles, Plus, ArrowUpRight, CheckCircle2, FileText, ChevronRight, Activity } from "lucide-react";
import { DashboardStats } from "../types";

interface DashboardProps {
  stats: DashboardStats;
  onNavigate: (tab: string) => void;
  onAddJobClick: () => void;
}

export default function Dashboard({ stats, onNavigate, onAddJobClick }: DashboardProps) {
  // Color palette for chart bars
  const COLORS = {
    Interested: "#4f46e5",    // indigo-600
    Applied: "#8b5cf6",       // purple-500
    Interviewing: "#06b6d4",  // cyan-500
    Offered: "#10b981",       // emerald-500
    Rejected: "#ef4444"        // red-500
  };

  const statusData = [
    { name: "Interested", value: stats.statusBreakdown.Interested, color: COLORS.Interested },
    { name: "Applied", value: stats.statusBreakdown.Applied, color: COLORS.Applied },
    { name: "Interviewing", value: stats.statusBreakdown.Interviewing, color: COLORS.Interviewing },
    { name: "Offered", value: stats.statusBreakdown.Offered, color: COLORS.Offered },
    { name: "Rejected", value: stats.statusBreakdown.Rejected, color: COLORS.Rejected }
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-850 px-3 py-2 rounded-xl text-xs text-white shadow-xl">
          <p className="font-semibold">{payload[0].name}</p>
          <p className="text-indigo-400 mt-0.5">Value: {payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Header Grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            Overview Dashboard <Sparkles className="w-5 h-5 text-indigo-400" />
          </h1>
          <p className="text-slate-400 text-sm sm:text-base font-light">
            Monitor your resume's ATS health, practice responses, and track application deadlines.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("tracker")}
            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-750 text-slate-300 rounded-xl text-sm font-medium transition cursor-pointer"
          >
            Manage Applications
          </button>
          <button
            onClick={onAddJobClick}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-500/10"
          >
            <Plus className="w-4 h-4" /> Save New Job
          </button>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="bg-slate-900/60 border border-slate-900 hover:border-indigo-500/20 rounded-2xl p-6 transition group relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Tracked Jobs</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-900/40 flex items-center justify-center text-indigo-400">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{stats.totalJobs}</span>
            <span className="text-xs text-indigo-400 font-medium">applications</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Active listings currently stored</p>
        </div>

        {/* Card 2 */}
        <div className="bg-slate-900/60 border border-slate-900 hover:border-purple-500/20 rounded-2xl p-6 transition group relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-purple-500" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Average ATS Score</span>
            <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-900/40 flex items-center justify-center text-purple-400">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{stats.averageAtsScore}%</span>
            <span className="text-xs text-purple-400 font-medium">rating</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Optimized for job scanners</p>
        </div>

        {/* Card 3 */}
        <div className="bg-slate-900/60 border border-slate-900 hover:border-cyan-500/20 rounded-2xl p-6 transition group relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan-500" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Interview Rate</span>
            <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-900/40 flex items-center justify-center text-cyan-400">
              <HelpCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{stats.interviewRate}%</span>
            <span className="text-xs text-cyan-400 font-medium">positive</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Offers or positive callbacks</p>
        </div>

        {/* Card 4 */}
        <div className="bg-slate-900/60 border border-slate-900 hover:border-emerald-500/20 rounded-2xl p-6 transition group relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Upcoming Deadlines</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-900/40 flex items-center justify-center text-emerald-400">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{stats.upcomingDeadlinesCount}</span>
            <span className="text-xs text-emerald-400 font-medium">pending</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Closing dates in the next 14 days</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Chart: ATS Score history Area */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-white text-base">ATS Optimization Curve</h3>
              <p className="text-xs text-slate-500">Compatibility scores from recent job match operations</p>
            </div>
            <button
              onClick={() => onNavigate("matcher")}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer transition"
            >
              Analyze Resume <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.atsHistory} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="atsGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} domain={[50, 100]} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#atsGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Chart: Status breakdown Bar */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-white text-base">Application Funnel</h3>
              <p className="text-xs text-slate-500">Distribution of positions across pipeline statuses</p>
            </div>
            <button
              onClick={() => onNavigate("tracker")}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer transition"
            >
              Pipeline View <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={32}>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Two Columns: Recent Activities & Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left: Recent Activity Feed */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 md:col-span-7">
          <h3 className="font-bold text-white text-base mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-400" /> Recent Action Log
          </h3>

          {stats.recentActivity.length === 0 ? (
            <div className="py-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
              <p className="text-sm">No recent actions logged.</p>
              <p className="text-xs mt-1 text-slate-600">Your updates, match scores, and trackers will show up here.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {stats.recentActivity.map((act, i) => {
                const isLast = i === stats.recentActivity.length - 1;
                return (
                  <div key={act.id} className="relative flex items-start gap-4">
                    {!isLast && (
                      <span className="absolute left-4 top-8 bottom-[-24px] w-0.5 bg-slate-850" />
                    )}
                    <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-semibold bg-slate-900 border border-slate-800">
                      {act.type === "resume_create" && <FileText className="w-4 h-4 text-indigo-400" />}
                      {act.type === "job_add" && <Briefcase className="w-4 h-4 text-cyan-400" />}
                      {act.type === "ats_match" && <Target className="w-4 h-4 text-purple-400" />}
                      {act.type === "interview_prep" && <Sparkles className="w-4 h-4 text-pink-400" />}
                      {act.type === "status_change" && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-white truncate">{act.title}</p>
                        <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap">
                          {new Date(act.timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{act.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Platform Shortcuts & Tips */}
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 md:col-span-5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white text-base mb-4">Launchpad Shortcuts</h3>
            <div className="space-y-3">
              <button
                onClick={() => onNavigate("resume")}
                className="w-full p-3 bg-slate-900 hover:bg-slate-850 border border-slate-850 rounded-xl flex items-center justify-between text-left transition text-sm text-slate-300 hover:text-white cursor-pointer group"
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" /> Resume Section Editor
                </span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition" />
              </button>

              <button
                onClick={() => onNavigate("matcher")}
                className="w-full p-3 bg-slate-900 hover:bg-slate-850 border border-slate-850 rounded-xl flex items-center justify-between text-left transition text-sm text-slate-300 hover:text-white cursor-pointer group"
              >
                <span className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-purple-400" /> Paste Job Description
                </span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition" />
              </button>

              <button
                onClick={() => onNavigate("interview")}
                className="w-full p-3 bg-slate-900 hover:bg-slate-850 border border-slate-850 rounded-xl flex items-center justify-between text-left transition text-sm text-slate-300 hover:text-white cursor-pointer group"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-pink-400" /> Prep Custom Questions
                </span>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition" />
              </button>
            </div>
          </div>

          <div className="mt-6 p-4 bg-indigo-950/20 border border-indigo-900/30 rounded-xl">
            <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-400 animate-bounce" /> Pro Tip: Target Keywords
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              When scanning jobs, paste the exact requirements line items. AI-driven keyword density scores increase when you integrate tools natively under Experience descriptions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
