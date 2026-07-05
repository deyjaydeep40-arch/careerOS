/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Settings as SettingsIcon, Shield, CheckCircle2, Key, AlertTriangle, LogOut, Check } from "lucide-react";

interface SettingsProps {
  currentUser: { email: string; name?: string; targetRole?: string } | null;
  onUpdateProfile: (name: string, targetRole: string) => Promise<void>;
  onLogout: () => void;
}

export default function Settings({ currentUser, onUpdateProfile, onLogout }: SettingsProps) {
  const [name, setName] = useState(currentUser?.name || "Jaydeep Dey");
  const [targetRole, setTargetRole] = useState(currentUser?.targetRole || "Full-Stack Software Engineer");
  const [isUpdating, setIsUpdating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      await onUpdateProfile(name, targetRole);
      showToast("Profile details updated successfully!");
    } catch (err) {
      showToast("Failed to update profile details.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in relative">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-indigo-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-indigo-500 animate-slide-in text-sm font-semibold">
          <Check className="w-4 h-4" /> {toastMessage}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          System Configuration <SettingsIcon className="w-5.5 h-5.5 text-slate-400" />
        </h1>
        <p className="text-slate-400 text-sm font-light">
          Manage your career targets, verify security configurations, or sign out of your account.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Profile Settings Left (col-span-7) */}
        <div className="md:col-span-7 bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-400" /> Professional Profile
          </h3>

          <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs text-slate-300">
            <div>
              <label className="block text-slate-500 font-semibold mb-1">Email account</label>
              <input
                type="email"
                disabled
                value={currentUser?.email || "deyjaydeep40@gmail.com"}
                className="w-full bg-slate-950/60 border border-slate-900 rounded-xl px-4 py-2.5 text-slate-500 outline-none cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Preferred Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition"
                />
              </div>
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Target Developer Role</label>
                <input
                  type="text"
                  required
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-white outline-none focus:border-indigo-500 transition"
                  placeholder="e.g. Backend SWE"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-850 flex items-center justify-between">
              <p className="text-[10px] text-slate-500">
                These fields are automatically integrated to prime the AI Interview Coach.
              </p>
              <button
                type="submit"
                disabled={isUpdating}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold transition cursor-pointer disabled:opacity-50"
              >
                {isUpdating ? "Updating..." : "Save Profile"}
              </button>
            </div>
          </form>
        </div>

        {/* Security / Keys Status Right (col-span-5) */}
        <div className="md:col-span-5 space-y-6">
          
          {/* Key Checklist */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Key className="w-4 h-4 text-purple-400" /> Platform API Keys
            </h3>

            <div className="space-y-4">
              {/* AI Key Row */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-white">AI Engine Connection</p>
                  <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">Active Fallback Enabled</p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              </div>

              {/* PDF Print Engine */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-white">Browser Print Engines</p>
                  <p className="text-[10px] text-emerald-400 font-semibold mt-0.5">Native PDF Drivers</p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              </div>
            </div>

            <div className="p-3 bg-indigo-950/10 border border-indigo-900/20 rounded-xl text-[10px] text-slate-400 leading-relaxed">
              <span className="font-bold text-indigo-300">No Key Hook-up Needed:</span> All AI evaluations are pre-loaded with standard server proxy engines, guaranteeing immediate scanning and coaching feedback.
            </div>
          </div>

          {/* Logout card */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Account Operations</h4>
            <p className="text-xs text-slate-400">Sign out of the workspace container. Cached state profiles will be preserved.</p>
            <button
              onClick={onLogout}
              className="w-full py-2.5 bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-900/20 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
