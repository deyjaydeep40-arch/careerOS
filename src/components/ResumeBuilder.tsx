/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Plus, Trash2, Save, Download, Sparkles, User, FileText, Briefcase, GraduationCap, Code, Globe, Grid, Check } from "lucide-react";
import { Resume, Experience, Education, Project } from "../types";

interface ResumeBuilderProps {
  initialResume: Resume | null;
  onSaveResume: (resume: Resume) => Promise<void>;
}

export default function ResumeBuilder({ initialResume, onSaveResume }: ResumeBuilderProps) {
  // Empty states
  const emptyResume: Resume = {
    id: "",
    userId: "",
    title: "My Full-Stack Developer Resume",
    summary: "Dedicated developer passionate about crafting robust frontend and backend solutions.",
    template: "modern",
    updatedAt: new Date().toISOString(),
    contactInfo: {
      name: "Jaydeep Dey",
      email: "deyjaydeep40@gmail.com",
      phone: "+1 (555) 019-2834",
      location: "San Francisco, CA",
      linkedin: "linkedin.com/in/jaydeepdey",
      github: "github.com/jaydeepdey",
      portfolio: "jaydeepdey.dev",
    },
    experience: [],
    education: [],
    projects: [],
    skills: ["React", "TypeScript", "Node.js", "Tailwind CSS", "Git"],
    languages: ["English"]
  };

  const [resume, setResume] = useState<Resume>(initialResume || emptyResume);
  const [activeFormTab, setActiveFormTab] = useState<'personal' | 'experience' | 'education' | 'projects' | 'skills'>('personal');
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handlePersonalChange = (field: string, value: string) => {
    setResume(prev => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        [field]: value
      }
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveResume(resume);
      showToast("Resume successfully saved to database!");
    } catch (err) {
      showToast("Error saving resume. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const triggerPrint = () => {
    window.print();
  };

  // List manipulators: Experience
  const addExperience = () => {
    const newExp: Experience = {
      id: "exp-" + Math.random().toString(36).substring(2, 9),
      company: "",
      position: "",
      startDate: "",
      endDate: "",
      current: false,
      description: ""
    };
    setResume(prev => ({
      ...prev,
      experience: [...prev.experience, newExp]
    }));
  };

  const updateExperience = (index: number, field: keyof Experience, value: any) => {
    const updated = [...resume.experience];
    updated[index] = { ...updated[index], [field]: value };
    setResume(prev => ({ ...prev, experience: updated }));
  };

  const deleteExperience = (id: string) => {
    setResume(prev => ({
      ...prev,
      experience: prev.experience.filter(e => e.id !== id)
    }));
  };

  // List manipulators: Education
  const addEducation = () => {
    const newEdu: Education = {
      id: "edu-" + Math.random().toString(36).substring(2, 9),
      institution: "",
      degree: "",
      fieldOfStudy: "",
      startDate: "",
      endDate: "",
      grade: ""
    };
    setResume(prev => ({
      ...prev,
      education: [...prev.education, newEdu]
    }));
  };

  const updateEducation = (index: number, field: keyof Education, value: any) => {
    const updated = [...resume.education];
    updated[index] = { ...updated[index], [field]: value };
    setResume(prev => ({ ...prev, education: updated }));
  };

  const deleteEducation = (id: string) => {
    setResume(prev => ({
      ...prev,
      education: prev.education.filter(e => e.id !== id)
    }));
  };

  // List manipulators: Projects
  const addProject = () => {
    const newProj: Project = {
      id: "proj-" + Math.random().toString(36).substring(2, 9),
      name: "",
      description: "",
      technologies: "",
      url: ""
    };
    setResume(prev => ({
      ...prev,
      projects: [...prev.projects, newProj]
    }));
  };

  const updateProject = (index: number, field: keyof Project, value: any) => {
    const updated = [...resume.projects];
    updated[index] = { ...updated[index], [field]: value };
    setResume(prev => ({ ...prev, projects: updated }));
  };

  const deleteProject = (id: string) => {
    setResume(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id)
    }));
  };

  // Skills change
  const handleSkillsChange = (val: string) => {
    setResume(prev => ({
      ...prev,
      skills: val.split(",").map(s => s.trim()).filter(Boolean)
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in relative">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-indigo-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-indigo-500 animate-slide-in text-sm font-semibold">
          <Check className="w-4 h-4" /> {toastMessage}
        </div>
      )}

      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-6 print:hidden">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            Resume Section Editor <FileText className="w-5.5 h-5.5 text-indigo-400" />
          </h1>
          <p className="text-slate-400 text-sm font-light">
            Fill in your accomplishments on the left and see an elegant live template preview render on the right.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-750 text-slate-300 rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {isSaving ? "Saving..." : "Save Resume"}
          </button>
          <button
            onClick={triggerPrint}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/10"
          >
            <Download className="w-4 h-4" /> Export as PDF / Print
          </button>
        </div>
      </div>

      {/* Main Grid: Forms Left, Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Editing Forms Accordion (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6 print:hidden">
          {/* Form navigation pills */}
          <div className="flex flex-wrap gap-2 border-b border-slate-900 pb-4">
            <button
              onClick={() => setActiveFormTab('personal')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeFormTab === 'personal' ? 'bg-indigo-950/80 border border-indigo-950 text-indigo-300 shadow-sm' : 'bg-slate-900/40 border border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <User className="w-3.5 h-3.5" /> Personal Details
            </button>
            <button
              onClick={() => setActiveFormTab('experience')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeFormTab === 'experience' ? 'bg-indigo-950/80 border border-indigo-950 text-indigo-300 shadow-sm' : 'bg-slate-900/40 border border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" /> Experience
            </button>
            <button
              onClick={() => setActiveFormTab('education')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeFormTab === 'education' ? 'bg-indigo-950/80 border border-indigo-950 text-indigo-300 shadow-sm' : 'bg-slate-900/40 border border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" /> Education
            </button>
            <button
              onClick={() => setActiveFormTab('projects')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeFormTab === 'projects' ? 'bg-indigo-950/80 border border-indigo-950 text-indigo-300 shadow-sm' : 'bg-slate-900/40 border border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <Grid className="w-3.5 h-3.5" /> Projects
            </button>
            <button
              onClick={() => setActiveFormTab('skills')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeFormTab === 'skills' ? 'bg-indigo-950/80 border border-indigo-950 text-indigo-300 shadow-sm' : 'bg-slate-900/40 border border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <Code className="w-3.5 h-3.5" /> Skills & Info
            </button>
          </div>

          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-6">
            
            {/* TAB 1: PERSONAL DETAILS */}
            {activeFormTab === 'personal' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Contact & Metadata</h3>
                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Resume Document Title</label>
                  <input
                    type="text"
                    value={resume.title}
                    onChange={(e) => setResume(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:ring-0 outline-none transition"
                    placeholder="Full-Stack Developer Resume"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-500 font-medium mb-1">Full Name</label>
                    <input
                      type="text"
                      value={resume.contactInfo.name}
                      onChange={(e) => handlePersonalChange('name', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:ring-0 outline-none transition"
                      placeholder="Jaydeep Dey"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 font-medium mb-1">Email address</label>
                    <input
                      type="email"
                      value={resume.contactInfo.email}
                      onChange={(e) => handlePersonalChange('email', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:ring-0 outline-none transition"
                      placeholder="deyjaydeep40@gmail.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-500 font-medium mb-1">Phone number</label>
                    <input
                      type="text"
                      value={resume.contactInfo.phone}
                      onChange={(e) => handlePersonalChange('phone', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:ring-0 outline-none transition"
                      placeholder="+1 (555) 019-2834"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 font-medium mb-1">Location</label>
                    <input
                      type="text"
                      value={resume.contactInfo.location}
                      onChange={(e) => handlePersonalChange('location', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:ring-0 outline-none transition"
                      placeholder="San Francisco, CA"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-500 font-medium mb-1">LinkedIn</label>
                    <input
                      type="text"
                      value={resume.contactInfo.linkedin || ""}
                      onChange={(e) => handlePersonalChange('linkedin', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500 outline-none transition"
                      placeholder="linkedin.com/in/username"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 font-medium mb-1">GitHub</label>
                    <input
                      type="text"
                      value={resume.contactInfo.github || ""}
                      onChange={(e) => handlePersonalChange('github', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500 outline-none transition"
                      placeholder="github.com/username"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 font-medium mb-1">Portfolio</label>
                    <input
                      type="text"
                      value={resume.contactInfo.portfolio || ""}
                      onChange={(e) => handlePersonalChange('portfolio', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500 outline-none transition"
                      placeholder="username.dev"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Summary / Objective</label>
                  <textarea
                    rows={4}
                    value={resume.summary}
                    onChange={(e) => setResume(prev => ({ ...prev, summary: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:ring-0 outline-none transition resize-none"
                    placeholder="Enter 2-3 sentence overview..."
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-2">Visual Template Style</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['modern', 'classic', 'elegant', 'tech'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setResume(prev => ({ ...prev, template: t }))}
                        className={`py-2 text-center rounded-xl text-xs font-semibold capitalize cursor-pointer transition border ${
                          resume.template === t
                            ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                            : 'bg-slate-900 border-slate-850 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: PROFESSIONAL EXPERIENCE */}
            {activeFormTab === 'experience' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Employment History</h3>
                  <button
                    onClick={addExperience}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xs font-semibold text-indigo-400 flex items-center gap-1 cursor-pointer transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Job
                  </button>
                </div>

                {resume.experience.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 border border-dashed border-slate-850 rounded-xl">
                    No positions added yet. Click "Add Job" to start.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {resume.experience.map((exp, idx) => (
                      <div key={exp.id} className="p-4 bg-slate-900 rounded-xl border border-slate-850 space-y-3 relative group">
                        <button
                          onClick={() => deleteExperience(exp.id)}
                          className="absolute top-4 right-4 text-slate-600 hover:text-red-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">Company</label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. Stripe"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">Position / Role</label>
                            <input
                              type="text"
                              value={exp.position}
                              onChange={(e) => updateExperience(idx, 'position', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. Software Engineer Intern"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">Start Date</label>
                            <input
                              type="text"
                              value={exp.startDate}
                              onChange={(e) => updateExperience(idx, 'startDate', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2 py-1.5 text-[11px] text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. 2024-06"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">End Date</label>
                            <input
                              type="text"
                              disabled={exp.current}
                              value={exp.endDate}
                              onChange={(e) => updateExperience(idx, 'endDate', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2 py-1.5 text-[11px] text-white focus:border-indigo-500 outline-none transition disabled:opacity-40"
                              placeholder="e.g. 2024-12"
                            />
                          </div>
                          <div className="flex items-center justify-center pt-4">
                            <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={exp.current}
                                onChange={(e) => {
                                  updateExperience(idx, 'current', e.target.checked);
                                  if (e.target.checked) updateExperience(idx, 'endDate', '');
                                }}
                                className="rounded text-indigo-600 border-slate-800 bg-slate-950 outline-none"
                              />
                              Present
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-medium mb-1">Role Description / Bullet Points (one per line, start with • or -)</label>
                          <textarea
                            rows={4}
                            value={exp.description}
                            onChange={(e) => updateExperience(idx, 'description', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition resize-none font-mono"
                            placeholder="• Bullet point #1&#10;• Bullet point #2"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: EDUCATION */}
            {activeFormTab === 'education' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Degrees & Certifications</h3>
                  <button
                    onClick={addEducation}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xs font-semibold text-indigo-400 flex items-center gap-1 cursor-pointer transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Degree
                  </button>
                </div>

                {resume.education.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 border border-dashed border-slate-850 rounded-xl">
                    No items added yet. Click "Add Degree" to start.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {resume.education.map((edu, idx) => (
                      <div key={edu.id} className="p-4 bg-slate-900 rounded-xl border border-slate-850 space-y-3 relative">
                        <button
                          onClick={() => deleteEducation(edu.id)}
                          className="absolute top-4 right-4 text-slate-600 hover:text-red-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-medium mb-1">Institution / School</label>
                          <input
                            type="text"
                            value={edu.institution}
                            onChange={(e) => updateEducation(idx, 'institution', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                            placeholder="e.g. UC Berkeley"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">Degree</label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. BS"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">Field of Study</label>
                            <input
                              type="text"
                              value={edu.fieldOfStudy}
                              onChange={(e) => updateEducation(idx, 'fieldOfStudy', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. Computer Science"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">Start Date</label>
                            <input
                              type="text"
                              value={edu.startDate}
                              onChange={(e) => updateEducation(idx, 'startDate', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. 2022-09"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">Graduation Date</label>
                            <input
                              type="text"
                              value={edu.endDate}
                              onChange={(e) => updateEducation(idx, 'endDate', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. 2026-05"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">GPA / Score</label>
                            <input
                              type="text"
                              value={edu.grade || ""}
                              onChange={(e) => updateEducation(idx, 'grade', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. 3.8 GPA"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: PROJECTS */}
            {activeFormTab === 'projects' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Engineering Projects</h3>
                  <button
                    onClick={addProject}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xs font-semibold text-indigo-400 flex items-center gap-1 cursor-pointer transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Project
                  </button>
                </div>

                {resume.projects.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 border border-dashed border-slate-850 rounded-xl">
                    No engineering projects tracked yet. Click "Add Project" to start.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {resume.projects.map((proj, idx) => (
                      <div key={proj.id} className="p-4 bg-slate-900 rounded-xl border border-slate-850 space-y-3 relative">
                        <button
                          onClick={() => deleteProject(proj.id)}
                          className="absolute top-4 right-4 text-slate-600 hover:text-red-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">Project Name</label>
                            <input
                              type="text"
                              value={proj.name}
                              onChange={(e) => updateProject(idx, 'name', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. TaskHub Planner"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 font-medium mb-1">Project Link / URL</label>
                            <input
                              type="text"
                              value={proj.url || ""}
                              onChange={(e) => updateProject(idx, 'url', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                              placeholder="e.g. taskhub.io"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-medium mb-1">Technologies Utilized</label>
                          <input
                            type="text"
                            value={proj.technologies}
                            onChange={(e) => updateProject(idx, 'technologies', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition"
                            placeholder="e.g. React, Node.js, Tailwind, WebSockets"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-medium mb-1">Description Brief</label>
                          <textarea
                            rows={3}
                            value={proj.description}
                            onChange={(e) => updateProject(idx, 'description', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:border-indigo-500 outline-none transition resize-none"
                            placeholder="Briefly review the implementation, challenges and outcomes..."
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: SKILLS & LANGUAGES */}
            {activeFormTab === 'skills' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Skills & Languages</h3>
                
                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Skills (comma-separated list)</label>
                  <textarea
                    rows={4}
                    value={resume.skills.join(", ")}
                    onChange={(e) => handleSkillsChange(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:ring-0 outline-none transition resize-none font-mono"
                    placeholder="React, TypeScript, Node.js, Express, PostgreSQL"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Separate skills with standard commas for clean tag separation.</p>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 font-medium mb-1">Languages (comma-separated list)</label>
                  <input
                    type="text"
                    value={resume.languages.join(", ")}
                    onChange={(e) => setResume(prev => ({
                      ...prev,
                      languages: e.target.value.split(",").map(l => l.trim()).filter(Boolean)
                    }))}
                    className="w-full bg-slate-900 border border-slate-850 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 outline-none transition"
                    placeholder="English, Spanish"
                  />
                </div>
              </div>
            )}

          </div>
        </div>

        {/* RIGHT COLUMN: Live Premium HTML/CSS styled Preview (lg:col-span-7) */}
        <div className="lg:col-span-7 bg-white text-slate-800 rounded-2xl shadow-2xl p-8 sm:p-12 border border-slate-200 min-h-[850px] relative font-sans overflow-y-auto max-h-[1000px] print:m-0 print:border-none print:shadow-none print:max-h-none print:overflow-visible print:p-0 print:w-full">
          
          {/* Subtle print watermark inside dashboard, hidden when printing */}
          <div className="absolute top-4 right-4 text-[10px] uppercase font-bold tracking-widest text-slate-300 border border-slate-200 rounded px-2 py-0.5 print:hidden">
            Template: {resume.template}
          </div>

          {/* TEMPLATE ENGINE CSS RULES INJECTED VIA CLASSES */}
          <div className={`space-y-6 ${
            resume.template === 'classic' ? 'font-serif text-slate-900 tracking-normal' :
            resume.template === 'elegant' ? 'font-sans tracking-wide leading-relaxed' :
            resume.template === 'tech' ? 'font-mono text-sm leading-snug tracking-tight' :
            'font-sans text-slate-800 tracking-tight'
          }`}>
            
            {/* Contact Header Block */}
            <div className={`border-b-2 pb-5 ${
              resume.template === 'tech' ? 'border-dashed border-emerald-500/30' :
              resume.template === 'elegant' ? 'border-purple-600/20 text-center' :
              'border-slate-100'
            }`}>
              <h2 className={`font-bold tracking-tight ${
                resume.template === 'classic' ? 'text-3xl font-serif text-slate-900' :
                resume.template === 'elegant' ? 'text-2xl uppercase tracking-widest text-purple-900' :
                resume.template === 'tech' ? 'text-xl font-mono text-emerald-800' :
                'text-2xl text-slate-900'
              }`}>
                {resume.contactInfo.name || "YOUR FULL NAME"}
              </h2>
              
              <div className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-slate-500 ${
                resume.template === 'elegant' ? 'justify-center' : ''
              }`}>
                <span className="font-medium text-slate-600">{resume.contactInfo.email}</span>
                <span>•</span>
                <span>{resume.contactInfo.phone}</span>
                <span>•</span>
                <span>{resume.contactInfo.location}</span>
              </div>

              {/* Links */}
              <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-[11px] text-slate-400 font-mono ${
                resume.template === 'elegant' ? 'justify-center' : ''
              }`}>
                {resume.contactInfo.linkedin && (
                  <span>li: {resume.contactInfo.linkedin}</span>
                )}
                {resume.contactInfo.github && (
                  <span>gh: {resume.contactInfo.github}</span>
                )}
                {resume.contactInfo.portfolio && (
                  <span>web: {resume.contactInfo.portfolio}</span>
                )}
              </div>
            </div>

            {/* Professional Summary */}
            {resume.summary && (
              <div className="space-y-1.5">
                <h3 className={`text-xs font-bold uppercase tracking-wider ${
                  resume.template === 'tech' ? 'text-emerald-700' :
                  resume.template === 'elegant' ? 'text-purple-800' :
                  'text-indigo-600'
                }`}>
                  Professional Summary
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 whitespace-pre-line font-sans">
                  {resume.summary}
                </p>
              </div>
            )}

            {/* Experience List */}
            {resume.experience.length > 0 && (
              <div className="space-y-3">
                <h3 className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                  resume.template === 'tech' ? 'text-emerald-700 border-dashed border-emerald-500/20' :
                  resume.template === 'elegant' ? 'text-purple-800 border-purple-600/10' :
                  'text-indigo-600 border-slate-100'
                }`}>
                  Professional Experience
                </h3>
                
                <div className="space-y-4">
                  {resume.experience.map((exp) => (
                    <div key={exp.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900">{exp.position || "Untitled Position"}</span>
                          <span className="text-slate-400 font-mono mx-1.5">at</span>
                          <span className="font-semibold text-slate-700">{exp.company || "Unnamed Company"}</span>
                        </div>
                        <span className="text-slate-400 font-mono">
                          {exp.startDate} – {exp.current ? "Present" : exp.endDate}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600 whitespace-pre-line pl-2 border-l border-slate-100">
                        {exp.description || "Enter your accomplishments..."}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects List */}
            {resume.projects.length > 0 && (
              <div className="space-y-3">
                <h3 className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                  resume.template === 'tech' ? 'text-emerald-700 border-dashed border-emerald-500/20' :
                  resume.template === 'elegant' ? 'text-purple-800 border-purple-600/10' :
                  'text-indigo-600 border-slate-100'
                }`}>
                  Technical Projects
                </h3>

                <div className="space-y-4">
                  {resume.projects.map((proj) => (
                    <div key={proj.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900">{proj.name || "Untitled Project"}</span>
                          {proj.url && (
                            <span className="text-[10px] text-slate-400 font-mono ml-2">({proj.url})</span>
                          )}
                        </div>
                        <span className="text-[10px] bg-slate-100 text-slate-600 font-mono px-1.5 py-0.5 rounded">
                          {proj.technologies}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600 pl-2">
                        {proj.description || "Describe implementation features..."}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education List */}
            {resume.education.length > 0 && (
              <div className="space-y-3">
                <h3 className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                  resume.template === 'tech' ? 'text-emerald-700 border-dashed border-emerald-500/20' :
                  resume.template === 'elegant' ? 'text-purple-800 border-purple-600/10' :
                  'text-indigo-600 border-slate-100'
                }`}>
                  Education
                </h3>

                <div className="space-y-3">
                  {resume.education.map((edu) => (
                    <div key={edu.id} className="flex justify-between items-start text-xs">
                      <div>
                        <span className="font-bold text-slate-900">{edu.institution || "Unnamed School"}</span>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {edu.degree} in {edu.fieldOfStudy} {edu.grade ? `(${edu.grade})` : ""}
                        </div>
                      </div>
                      <span className="text-slate-400 font-mono">
                        {edu.startDate} – {edu.endDate}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills Block */}
            {resume.skills.length > 0 && (
              <div className="space-y-2">
                <h3 className={`text-xs font-bold uppercase tracking-wider border-b pb-1 ${
                  resume.template === 'tech' ? 'text-emerald-700 border-dashed border-emerald-500/20' :
                  resume.template === 'elegant' ? 'text-purple-800 border-purple-600/10' :
                  'text-indigo-600 border-slate-100'
                }`}>
                  Core Skills & Information
                </h3>
                <div className="text-xs text-slate-600 leading-relaxed font-sans">
                  <span className="font-bold text-slate-800">Technologies:</span>{" "}
                  {resume.skills.join(", ")}
                </div>
                {resume.languages.length > 0 && (
                  <div className="text-xs text-slate-600 leading-relaxed font-sans">
                    <span className="font-bold text-slate-800">Languages:</span>{" "}
                    {resume.languages.join(", ")}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
