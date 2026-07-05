/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useMemo } from "react";
import { 
  Plus, 
  Briefcase, 
  Calendar, 
  DollarSign, 
  Trash2, 
  Edit3, 
  ArrowRight, 
  ExternalLink, 
  Filter, 
  Grid, 
  List, 
  MapPin, 
  Check, 
  Copy, 
  Mail, 
  CheckSquare, 
  Square, 
  Sparkles, 
  Info, 
  Clock, 
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Bell,
  Send,
  CalendarDays,
  Play,
  LayoutDashboard,
  Sparkle,
  GripVertical
} from "lucide-react";
import { JobApplication, JobStatus } from "../types";

interface JobTrackerProps {
  applications: JobApplication[];
  onAddApplication: (app: Omit<JobApplication, "id" | "userId" | "createdAt">) => Promise<void>;
  onUpdateApplication: (id: string, fieldsOrStatus: any) => Promise<void>;
  onDeleteApplication: (id: string) => Promise<void>;
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}

// Delimiters for serializing custom database structures inside the notes string
const MILESTONE_DELIMITER = "--- MILESTONES ---";
const FOLLOWUP_DELIMITER = "--- FOLLOWUPS ---";

interface Milestone {
  text: string;
  completed: boolean;
  isDefault?: boolean;
}

interface FollowUpConfig {
  intervalDays: number;
  lastFollowUpDate: string; // ISO String or empty
}

// Global Parser for storing complex state securely inside string fields
const parseNotesAndMetadata = (notesStr: string = "") => {
  const defaultTexts = [
    "Tailor Resume & run ATS check",
    "Submit Application",
    "Send LinkedIn message to hiring team",
    "Prepare behavioral stories",
    "Send post-interview thank you email"
  ];

  // 1. Split Followup block out first
  const followupParts = notesStr.split(FOLLOWUP_DELIMITER);
  const notesAndMilestones = followupParts[0] || "";
  
  let followupConfig: FollowUpConfig = { intervalDays: 7, lastFollowUpDate: "" };
  if (followupParts.length >= 2) {
    try {
      const parsed = JSON.parse(followupParts[1].trim());
      if (parsed) {
        followupConfig = {
          intervalDays: Number(parsed.intervalDays) || 7,
          lastFollowUpDate: parsed.lastFollowUpDate || ""
        };
      }
    } catch (e) {
      // Ignored
    }
  }

  // 2. Split Milestones block
  const milestoneParts = notesAndMilestones.split(MILESTONE_DELIMITER);
  const cleanNotes = milestoneParts[0].trim();

  let milestones: Milestone[] = [];
  if (milestoneParts.length >= 2) {
    const lines = milestoneParts[1].split("\n").filter(line => line.trim());
    lines.forEach(line => {
      const completed = line.startsWith("[x]") || line.includes("[x]");
      const text = line.replace(/^(-\s*)?\[[x ]\]\s*/i, "").trim();
      if (text) {
        milestones.push({
          text,
          completed,
          isDefault: defaultTexts.includes(text)
        });
      }
    });
  }

  // Backfill default milestones if they are missing
  defaultTexts.forEach(defText => {
    if (!milestones.some(m => m.text.toLowerCase() === defText.toLowerCase())) {
      milestones.push({ text: defText, completed: false, isDefault: true });
    }
  });

  return { cleanNotes, milestones, followupConfig };
};

const serializeNotesAll = (
  cleanNotes: string, 
  milestones: Milestone[], 
  followup: FollowUpConfig
) => {
  const milestoneBlock = milestones
    .map(m => `${m.completed ? "[x]" : "[ ]"} ${m.text}`)
    .join("\n");
  const followupBlock = JSON.stringify(followup);
  
  return `${cleanNotes}\n\n${MILESTONE_DELIMITER}\n${milestoneBlock}\n\n${FOLLOWUP_DELIMITER}\n${followupBlock}`;
};

export default function JobTracker({
  applications,
  onAddApplication,
  onUpdateApplication,
  onDeleteApplication,
  isAddModalOpen,
  setIsAddModalOpen
}: JobTrackerProps) {
  // Navigation tabs for the productivity interface
  const [viewMode, setViewMode] = useState<'dashboard' | 'board' | 'table'>('dashboard');
  const STATUSES: JobStatus[] = ["Interested", "Applied", "Interviewing", "Offered", "Rejected"];
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Add application form state
  const [newCompany, setNewCompany] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newStatus, setNewStatus] = useState<JobStatus>("Interested");
  const [newLocation, setNewLocation] = useState("");
  const [newSalary, setNewSalary] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [newJobUrl, setNewJobUrl] = useState("");
  const [newNotes, setNewNotes] = useState("");

  // Selected Active Application for Detail Cockpit Modal
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  
  // States for Editing Active Application details inside Modal
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [editCompany, setEditCompany] = useState("");
  const [editPosition, setEditPosition] = useState("");
  const [editSalary, setEditSalary] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editNotesText, setEditNotesText] = useState("");

  // Quick Action Forms on the Productivity Dashboard
  const [quickTaskText, setQuickTaskText] = useState("");
  const [quickTaskJobId, setQuickTaskJobId] = useState("");

  // Feedback notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Drag and Drop tracking states
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draggedOverCol, setDraggedOverCol] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, appId: string) => {
    setDraggingId(appId);
    e.dataTransfer.setData("text/plain", appId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDraggedOverCol(null);
  };

  const handleDragOver = (e: React.DragEvent, status: JobStatus) => {
    e.preventDefault();
    if (draggedOverCol !== status) {
      setDraggedOverCol(status);
    }
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: JobStatus) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData("text/plain") || draggingId;
    setDraggingId(null);
    setDraggedOverCol(null);
    if (!appId) return;

    const app = applications.find((a) => a.id === appId);
    if (!app) return;

    if (app.status !== targetStatus) {
      await onUpdateApplication(appId, targetStatus);
      triggerToast(`Successfully transitioned ${app.company} to ${targetStatus}!`);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany || !newRole) return;

    const initialMilestones: Milestone[] = [
      { text: "Tailor Resume & run ATS check", completed: false, isDefault: true },
      { text: "Submit Application", completed: false, isDefault: true },
      { text: "Send LinkedIn message to hiring team", completed: false, isDefault: true },
      { text: "Prepare behavioral stories", completed: false, isDefault: true },
      { text: "Send post-interview thank you email", completed: false, isDefault: true }
    ];
    const initialFollowUp: FollowUpConfig = { intervalDays: 7, lastFollowUpDate: "" };
    const initialNotesWithMetadata = serializeNotesAll(newNotes, initialMilestones, initialFollowUp);

    await onAddApplication({
      company: newCompany,
      position: newRole,
      status: newStatus,
      location: newLocation,
      salary: newSalary,
      deadline: newDeadline,
      url: newJobUrl,
      notes: initialNotesWithMetadata,
      appliedDate: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      history: [{ status: newStatus, date: new Date().toISOString() }]
    });

    // Reset Form
    setNewCompany("");
    setNewRole("");
    setNewStatus("Interested");
    setNewLocation("");
    setNewSalary("");
    setNewDeadline("");
    setNewJobUrl("");
    setNewNotes("");
    setIsAddModalOpen(false);
    triggerToast("Application added to pipeline!");
  };

  // Open details inside Cockpit Modal
  const handleOpenDetails = (app: JobApplication) => {
    setSelectedApp(app);
    setIsEditingDetails(false);
    setEditCompany(app.company);
    setEditPosition(app.position);
    setEditSalary(app.salary || "");
    setEditLocation(app.location || "");
    setEditDeadline(app.deadline || "");
    setEditUrl(app.url || "");
    
    const { cleanNotes } = parseNotesAndMetadata(app.notes || "");
    setEditNotesText(cleanNotes);
  };

  // Save cockpit modifications
  const handleSaveAppDetails = async () => {
    if (!selectedApp) return;
    
    const { milestones, followupConfig } = parseNotesAndMetadata(selectedApp.notes || "");
    const serializedNotes = serializeNotesAll(editNotesText, milestones, followupConfig);

    const updatedFields = {
      company: editCompany,
      position: editPosition,
      salary: editSalary,
      location: editLocation,
      deadline: editDeadline,
      url: editUrl,
      notes: serializedNotes
    };

    await onUpdateApplication(selectedApp.id, updatedFields);
    
    // Refresh modal copies
    const updatedAppRef = {
      ...selectedApp,
      ...updatedFields,
      updatedAt: new Date().toISOString()
    };
    setSelectedApp(updatedAppRef);
    setIsEditingDetails(false);
    triggerToast("Application details updated!");
  };

  // Toggle checklist milestone
  const handleToggleMilestone = async (appId: string, mIdx: number) => {
    const app = applications.find(a => a.id === appId);
    if (!app) return;

    const { cleanNotes, milestones, followupConfig } = parseNotesAndMetadata(app.notes || "");
    const updatedMilestones = [...milestones];
    updatedMilestones[mIdx] = {
      ...updatedMilestones[mIdx],
      completed: !updatedMilestones[mIdx].completed
    };

    const newNotesField = serializeNotesAll(cleanNotes, updatedMilestones, followupConfig);
    await onUpdateApplication(app.id, { notes: newNotesField });

    // Update local cockpit if matching
    if (selectedApp && selectedApp.id === app.id) {
      setSelectedApp({
        ...selectedApp,
        notes: newNotesField
      });
    }
    triggerToast("Goal task updated!");
  };

  // Add custom task to an application
  const handleAddCustomTask = async (appId: string, taskText: string) => {
    if (!taskText.trim()) return;
    const app = applications.find(a => a.id === appId);
    if (!app) return;

    const { cleanNotes, milestones, followupConfig } = parseNotesAndMetadata(app.notes || "");
    const updatedMilestones = [
      ...milestones,
      { text: taskText.trim(), completed: false, isDefault: false }
    ];

    const newNotesField = serializeNotesAll(cleanNotes, updatedMilestones, followupConfig);
    await onUpdateApplication(app.id, { notes: newNotesField });

    if (selectedApp && selectedApp.id === app.id) {
      setSelectedApp({
        ...selectedApp,
        notes: newNotesField
      });
    }
    triggerToast("Custom task added to pipeline!");
  };

  // Mark job follow-up as completed today
  const handleFollowUpCompletedToday = async (appId: string) => {
    const app = applications.find(a => a.id === appId);
    if (!app) return;

    const { cleanNotes, milestones, followupConfig } = parseNotesAndMetadata(app.notes || "");
    const updatedConfig: FollowUpConfig = {
      ...followupConfig,
      lastFollowUpDate: new Date().toISOString()
    };

    const newNotesField = serializeNotesAll(cleanNotes, milestones, updatedConfig);
    await onUpdateApplication(app.id, { notes: newNotesField });

    if (selectedApp && selectedApp.id === app.id) {
      setSelectedApp({
        ...selectedApp,
        notes: newNotesField
      });
    }
    triggerToast("Follow-up successfully registered!");
  };

  // Modify follow-up intervalDays for a specific application
  const handleUpdateFollowUpInterval = async (appId: string, days: number) => {
    const app = applications.find(a => a.id === appId);
    if (!app) return;

    const { cleanNotes, milestones, followupConfig } = parseNotesAndMetadata(app.notes || "");
    const updatedConfig: FollowUpConfig = {
      ...followupConfig,
      intervalDays: days
    };

    const newNotesField = serializeNotesAll(cleanNotes, milestones, updatedConfig);
    await onUpdateApplication(app.id, { notes: newNotesField });

    if (selectedApp && selectedApp.id === app.id) {
      setSelectedApp({
        ...selectedApp,
        notes: newNotesField
      });
    }
    triggerToast(`Follow-up schedule updated to ${days} days.`);
  };

  // Status transition inside details view
  const handleModalStatusTransition = async (newStat: JobStatus) => {
    if (!selectedApp) return;
    await onUpdateApplication(selectedApp.id, newStat);
    
    const updatedHistory = [
      ...(selectedApp.history || []),
      { status: newStat, date: new Date().toISOString().split("T")[0], note: `Transitioned to ${newStat}` }
    ];
    const updatedAppRef = {
      ...selectedApp,
      status: newStat,
      history: updatedHistory
    };
    setSelectedApp(updatedAppRef);
    triggerToast(`Pipeline state transitioned to ${newStat}!`);
  };

  // Copy outreach helper
  const handleCopyText = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  // Helper lists & metadata styling
  const getBadgeStyle = (stat: JobStatus) => {
    switch (stat) {
      case "Interested": return "bg-slate-900 text-slate-400 border border-slate-800";
      case "Applied": return "bg-indigo-950/20 text-indigo-400 border border-indigo-900/30";
      case "Interviewing": return "bg-cyan-950/20 text-cyan-400 border border-cyan-900/30";
      case "Offered": return "bg-emerald-950/20 text-emerald-400 border border-emerald-900/30";
      case "Rejected": return "bg-red-950/20 text-red-400 border border-red-900/30";
    }
  };

  const getStatusIndicatorDot = (stat: JobStatus) => {
    switch (stat) {
      case "Interested": return "bg-slate-500";
      case "Applied": return "bg-indigo-400";
      case "Interviewing": return "bg-cyan-400";
      case "Offered": return "bg-emerald-400";
      case "Rejected": return "bg-red-400";
    }
  };

  const filteredApps = statusFilter === "All"
    ? applications
    : applications.filter(a => a.status === statusFilter);

  // Computed properties for Dashboard Metrics
  const activeApplications = useMemo(() => {
    return applications.filter(a => a.status !== "Rejected" && a.status !== "Offered");
  }, [applications]);

  const statsBreakdown = useMemo(() => {
    let totalTasks = 0;
    let completedTasks = 0;

    applications.forEach(app => {
      const { milestones } = parseNotesAndMetadata(app.notes || "");
      totalTasks += milestones.length;
      completedTasks += milestones.filter(m => m.completed).length;
    });

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Follow-ups due today counter
    let followUpsDueCount = 0;
    const today = new Date();
    
    applications.forEach(app => {
      if (app.status === "Applied" || app.status === "Interviewing") {
        const { followupConfig } = parseNotesAndMetadata(app.notes || "");
        const baseDate = followupConfig.lastFollowUpDate 
          ? new Date(followupConfig.lastFollowUpDate) 
          : new Date(app.appliedDate || app.updatedAt);
          
        const diffTime = Math.abs(today.getTime() - baseDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays >= followupConfig.intervalDays) {
          followUpsDueCount++;
        }
      }
    });

    // Deadlines in next 7 days
    let upcomingDeadlinesCount = 0;
    applications.forEach(app => {
      if (app.deadline) {
        const dDate = new Date(app.deadline);
        const diff = (dDate.getTime() - today.getTime()) / (1000 * 300 * 288 * 10); // days
        if (diff >= 0 && diff <= 7) {
          upcomingDeadlinesCount++;
        }
      }
    });

    return {
      completionRate,
      followUpsDueCount,
      upcomingDeadlinesCount,
      activeCount: activeApplications.length
    };
  }, [applications, activeApplications]);

  // Real-time stage distribution memo for the visual funnel analysis widget
  const stageCounts = useMemo(() => {
    const counts = {
      Interested: 0,
      Applied: 0,
      Interviewing: 0,
      Offered: 0,
      Rejected: 0
    };
    applications.forEach(a => {
      if (counts[a.status] !== undefined) {
        counts[a.status]++;
      }
    });
    return counts;
  }, [applications]);

  // Aggregate List of Tasks across active positions
  const actionableTasks = useMemo(() => {
    const list: { appId: string; company: string; role: string; taskText: string; completed: boolean; index: number }[] = [];
    activeApplications.forEach(app => {
      const { milestones } = parseNotesAndMetadata(app.notes || "");
      milestones.forEach((m, idx) => {
        if (!m.completed) {
          list.push({
            appId: app.id,
            company: app.company,
            role: app.position,
            taskText: m.text,
            completed: m.completed,
            index: idx
          });
        }
      });
    });
    return list;
  }, [activeApplications]);

  // Daily Schedule Follow-ups status calculated
  const followUpScheduleList = useMemo(() => {
    const today = new Date();
    return applications
      .filter(app => app.status === "Applied" || app.status === "Interviewing")
      .map(app => {
        const { followupConfig } = parseNotesAndMetadata(app.notes || "");
        const baseDate = followupConfig.lastFollowUpDate 
          ? new Date(followupConfig.lastFollowUpDate) 
          : new Date(app.appliedDate || app.updatedAt);
          
        const diffDays = Math.floor((today.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
        const daysRemaining = followupConfig.intervalDays - diffDays;
        const isOverdue = daysRemaining <= 0;

        return {
          app,
          config: followupConfig,
          diffDays,
          daysRemaining,
          isOverdue
        };
      })
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [applications]);

  // Auto generated outreach templates
  const getOutreachTemplates = (app: JobApplication) => {
    const companyName = app.company || "[Company]";
    const positionTitle = app.position || "[Role]";
    
    return [
      {
        id: "linkedin",
        title: "LinkedIn Contact Message",
        desc: "High-conversion warm intro pitch inside LinkedIn's 300 character constraint.",
        text: `Hi [Name], I'm highly interested in the ${positionTitle} team at ${companyName}. I submitted my application and would love to connect to learn what tech initiatives you're focused on right now. Appreciate it!`
      },
      {
        id: "followup",
        title: "Application Follow-up Email",
        desc: "Friendly inquiry on recruitment timeline and roadmap update.",
        text: `Subject: Polite Inquiry: ${positionTitle} Application - [Your Name]\n\nDear Recruitment Team,\n\nI hope you are having an excellent week.\n\nI am reaching out to restate my high interest in the ${positionTitle} position at ${companyName} which I applied for recently. Given my solid skills in TypeScript, React, and server architecture, I am thrilled about the opportunity to add value to your current product pipeline.\n\nCould you please let me know if there are any updates regarding next steps in the screening process?\n\nSincerely,\n[Your Name]\n[Your Portfolio/LinkedIn]`
      }
    ];
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in relative text-slate-100">
      
      {/* Toast feedback alerts */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-indigo-900/50 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
          {toastMessage}
        </div>
      )}

      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
            Career Pipeline Cockpit <Briefcase className="w-6 h-6 text-indigo-400" />
          </h1>
          <p className="text-slate-400 text-sm font-light">
            Stay on top of active positions, schedule follow-ups, configure notifications, and check off milestone targets.
          </p>
        </div>

        {/* View mode switches & controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-900 border border-slate-850 rounded-xl p-1 flex items-center gap-1">
            <button
              onClick={() => setViewMode('dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${viewMode === 'dashboard' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-350'}`}
              title="Dashboard"
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${viewMode === 'board' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-350'}`}
              title="Kanban Board"
            >
              <Grid className="w-3.5 h-3.5" /> Board
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${viewMode === 'table' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-350'}`}
              title="Table View"
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-500/10"
          >
            <Plus className="w-4 h-4" /> Track Position
          </button>
        </div>
      </div>

      {/* PRODUCTIVITY DASHBOARD VIEW (PRIMARY ENTRY MODE) */}
      {viewMode === 'dashboard' && (
        <div className="space-y-6">
          
          {/* Productivity Ribbon Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-slate-900/60 border border-slate-900 rounded-2xl p-4 flex items-center gap-4">
              <div className="p-3 bg-indigo-950/40 rounded-xl border border-indigo-900/30 text-indigo-400">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Active Pipelines</span>
                <p className="text-xl font-bold text-white mt-0.5">{statsBreakdown.activeCount}</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-900 rounded-2xl p-4 flex items-center gap-4">
              <div className="p-3 bg-cyan-950/40 rounded-xl border border-cyan-900/30 text-cyan-400">
                <CheckSquare className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Productivity Score</span>
                <p className="text-xl font-bold text-white mt-0.5">{statsBreakdown.completionRate}% Done</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-900 rounded-2xl p-4 flex items-center gap-4">
              <div className="p-3 bg-amber-950/40 rounded-xl border border-amber-900/30 text-amber-400">
                <Bell className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Follow-ups Due Today</span>
                <p className="text-xl font-bold text-amber-400 mt-0.5">{statsBreakdown.followUpsDueCount}</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-900 rounded-2xl p-4 flex items-center gap-4">
              <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-900/30 text-emerald-400">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Closing Soon (7d)</span>
                <p className="text-xl font-bold text-white mt-0.5">{statsBreakdown.upcomingDeadlinesCount}</p>
              </div>
            </div>

          </div>

          {/* Interactive Conversion Funnel Analysis */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" /> Pipeline Conversion Funnel
                </h3>
                <p className="text-slate-400 text-[11px] font-light mt-0.5">
                  Track transitions, target bottlenecks, and click on any stage to inspect matching active roles in the board.
                </p>
              </div>
              <span className="text-[10px] bg-indigo-950 border border-indigo-900/30 text-indigo-400 font-mono px-2 py-0.5 rounded-md self-start sm:self-center">
                Interactive Velocity Insights
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Interested Stage */}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("Interested");
                  setViewMode("board");
                  triggerToast("Filtered board by Interested roles");
                }}
                className="bg-slate-950/60 border border-slate-900 hover:border-slate-800 p-4.5 rounded-xl text-left transition group cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">1. Discover</span>
                  <span className="text-xs font-bold px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg group-hover:text-white transition">
                    {stageCounts.Interested}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-white group-hover:text-slate-300">Interested</h4>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-2 border border-slate-850">
                    <div className="bg-slate-500 h-full transition-all" style={{ width: `${Math.min(100, (stageCounts.Interested / (applications.length || 1)) * 100)}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono mt-1 block">Lead Generation stage</span>
                </div>
              </button>

              {/* Applied Stage */}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("Applied");
                  setViewMode("board");
                  triggerToast("Filtered board by Applied roles");
                }}
                className="bg-slate-950/60 border border-slate-900 hover:border-indigo-950/50 p-4.5 rounded-xl text-left transition group cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">2. Action</span>
                  <span className="text-xs font-bold px-2 py-0.5 bg-indigo-950/40 border border-indigo-900/20 text-indigo-400 rounded-lg group-hover:text-indigo-300 transition">
                    {stageCounts.Applied}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-white group-hover:text-indigo-400">Applied</h4>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-2 border border-slate-850">
                    <div className="bg-indigo-500 h-full transition-all" style={{ width: `${Math.min(100, (stageCounts.Applied / (applications.length || 1)) * 100)}%` }} />
                  </div>
                  <span className="text-[10px] text-indigo-400 font-mono mt-1 block">
                    {stageCounts.Interested ? `${Math.round((stageCounts.Applied / (stageCounts.Interested + stageCounts.Applied || 1)) * 100)}% conversion rate` : "No leads yet"}
                  </span>
                </div>
              </button>

              {/* Interviewing Stage */}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("Interviewing");
                  setViewMode("board");
                  triggerToast("Filtered board by Interviewing roles");
                }}
                className="bg-slate-950/60 border border-slate-900 hover:border-cyan-950/50 p-4.5 rounded-xl text-left transition group cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">3. Evaluate</span>
                  <span className="text-xs font-bold px-2 py-0.5 bg-cyan-950/40 border border-cyan-900/20 text-cyan-400 rounded-lg group-hover:text-cyan-300 transition">
                    {stageCounts.Interviewing}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-white group-hover:text-cyan-400">Interviewing</h4>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-2 border border-slate-850">
                    <div className="bg-cyan-500 h-full transition-all" style={{ width: `${Math.min(100, (stageCounts.Interviewing / (applications.length || 1)) * 100)}%` }} />
                  </div>
                  <span className="text-[10px] text-cyan-400 font-mono mt-1 block">
                    {stageCounts.Applied ? `${Math.round((stageCounts.Interviewing / (stageCounts.Applied + stageCounts.Interviewing || 1)) * 100)}% callback rate` : "No applications yet"}
                  </span>
                </div>
              </button>

              {/* Offered Stage */}
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("Offered");
                  setViewMode("board");
                  triggerToast("Filtered board by Offered roles");
                }}
                className="bg-slate-950/60 border border-slate-900 hover:border-emerald-950/50 p-4.5 rounded-xl text-left transition group cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">4. Close</span>
                  <span className="text-xs font-bold px-2 py-0.5 bg-emerald-950/40 border border-emerald-900/20 text-emerald-400 rounded-lg group-hover:text-emerald-300 transition">
                    {stageCounts.Offered}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-white group-hover:text-emerald-400">Offered</h4>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-2 border border-slate-850">
                    <div className="bg-emerald-500 h-full transition-all" style={{ width: `${Math.min(100, (stageCounts.Offered / (applications.length || 1)) * 100)}%` }} />
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono mt-1 block">
                    {stageCounts.Interviewing ? `${Math.round((stageCounts.Offered / (stageCounts.Interviewing + stageCounts.Offered || 1)) * 100)}% success rate` : "No interviews yet"}
                  </span>
                </div>
              </button>

            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* LEFT AREA: Actionable Tasks & Reminders (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Daily Reminders Feed */}
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-indigo-400" /> Reminders & Proactive Suggestions
                  </h3>
                  <span className="text-[9px] bg-indigo-950 text-indigo-400 font-mono font-bold px-2 py-0.5 rounded-full">
                    Auto calculated
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Deadline Warnings */}
                  {applications.filter(a => a.deadline && a.status !== 'Rejected' && a.status !== 'Offered').map(app => {
                    const today = new Date();
                    const dDate = new Date(app.deadline!);
                    const diff = Math.ceil((dDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                    if (diff >= 0 && diff <= 5) {
                      return (
                        <div key={`rem-dl-${app.id}`} className="bg-red-950/20 border border-red-900/20 p-3.5 rounded-xl flex gap-3 items-start animate-fade-in">
                          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-white leading-tight">
                              Deadline Approaching for {app.company}!
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1">
                              The closing date for the <span className="font-bold text-slate-200">{app.position}</span> role is in {diff} days ({new Date(app.deadline!).toLocaleDateString()}). Review resume optimization today!
                            </p>
                          </div>
                          <button 
                            onClick={() => handleOpenDetails(app)}
                            className="px-2.5 py-1 bg-red-950 text-red-400 hover:bg-red-900 border border-red-900/30 text-[9px] font-bold rounded-lg cursor-pointer transition shrink-0"
                          >
                            Open Cockpit
                          </button>
                        </div>
                      );
                    }
                    return null;
                  })}

                  {/* Follow-up triggers */}
                  {followUpScheduleList.filter(item => item.isOverdue).map(item => (
                    <div key={`rem-fu-${item.app.id}`} className="bg-amber-950/10 border border-amber-900/20 p-3.5 rounded-xl flex gap-3 items-start animate-fade-in">
                      <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white leading-tight">
                          Follow-up Recommended: {item.app.company}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          It has been <span className="font-bold text-amber-300 font-mono">{item.diffDays} days</span> since your last contact regarding the <span className="text-slate-200 font-medium">{item.app.position}</span> pipeline. Send a custom outreach.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleFollowUpCompletedToday(item.app.id)}
                          className="px-2.5 py-1 bg-amber-950 text-amber-400 hover:bg-amber-900 border border-amber-900/30 text-[9px] font-bold rounded-lg cursor-pointer transition"
                        >
                          Mark Contacted
                        </button>
                        <button 
                          onClick={() => handleOpenDetails(item.app)}
                          className="px-2.5 py-1 bg-slate-800 text-slate-400 hover:bg-slate-750 text-[9px] font-bold rounded-lg cursor-pointer transition"
                        >
                          Templates
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Empty reminders state */}
                  {statsBreakdown.followUpsDueCount === 0 && applications.every(a => !a.deadline) && (
                    <div className="p-8 text-center border border-dashed border-slate-850 rounded-2xl text-slate-500 space-y-1">
                      <Sparkles className="w-5 h-5 mx-auto text-indigo-500/40" />
                      <p className="text-xs font-semibold text-slate-400">All pipelines are fully updated!</p>
                      <p className="text-[10px] text-slate-500 font-light max-w-xs mx-auto">No urgent action is currently flagged by our productivity scheduler.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actionable Task Lists Card */}
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                      <CheckSquare className="w-4 h-4" /> Pipeline Goal Checklist
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-1">Central list of pending tasks for active job applications</p>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                  {actionableTasks.map((task, idx) => (
                    <div 
                      key={`global-task-${task.appId}-${task.index}`}
                      className="bg-slate-950/40 border border-slate-900 p-3 rounded-xl flex items-start justify-between gap-3 hover:bg-slate-950 transition"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <button
                          onClick={() => handleToggleMilestone(task.appId, task.index)}
                          className="mt-0.5 text-indigo-400 hover:text-indigo-300 shrink-0 cursor-pointer"
                        >
                          <Square className="w-4 h-4 text-slate-800 hover:text-slate-600" />
                        </button>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white leading-tight truncate">{task.taskText}</p>
                          <p className="text-[9px] text-slate-500 mt-0.5 font-mono">
                            {task.company} &middot; <span className="text-slate-400 font-medium">{task.role}</span>
                          </p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleOpenDetails(applications.find(a => a.id === task.appId)!)}
                        className="p-1 hover:text-white text-slate-600 transition shrink-0 cursor-pointer"
                        title="Open Details Cockpit"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {actionableTasks.length === 0 && (
                    <div className="p-8 text-center text-slate-600 text-xs font-mono">
                      🎉 No active pipeline milestones pending. Add target jobs to populate checklist items!
                    </div>
                  )}
                </div>

                {/* Form to insert custom tasks to some application directly */}
                {activeApplications.length > 0 && (
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!quickTaskText.trim() || !quickTaskJobId) return;
                      handleAddCustomTask(quickTaskJobId, quickTaskText);
                      setQuickTaskText("");
                    }}
                    className="border-t border-slate-900 pt-4 flex gap-2"
                  >
                    <select
                      value={quickTaskJobId}
                      onChange={(e) => setQuickTaskJobId(e.target.value)}
                      required
                      className="bg-slate-950 border border-slate-850 rounded-xl px-2.5 py-1.5 text-[11px] text-slate-300 max-w-[150px] outline-none cursor-pointer"
                    >
                      <option value="">Select Company</option>
                      {activeApplications.map(app => (
                        <option key={app.id} value={app.id}>{app.company}</option>
                      ))}
                    </select>
                    
                    <input
                      type="text"
                      placeholder="Add custom milestone task to pipeline..."
                      value={quickTaskText}
                      onChange={(e) => setQuickTaskText(e.target.value)}
                      required
                      className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 text-[11px] text-white outline-none focus:border-indigo-500"
                    />

                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-[11px] cursor-pointer transition shrink-0"
                    >
                      Add Goal
                    </button>
                  </form>
                )}
              </div>

            </div>

            {/* RIGHT AREA: Follow-up Scheduler Panel (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Automated Follow-up Countdown List */}
              <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-400" /> Automated Follow-up Schedulers
                  </h3>
                  <span className="text-[9px] bg-slate-950 text-slate-500 font-mono px-2 py-0.5 rounded border border-slate-850">
                    Smart Trackers
                  </span>
                </div>

                <p className="text-[10px] text-slate-400 leading-normal">
                  Configure custom intervals per job. The pipeline automatically evaluates elapsed time since your last contact.
                </p>

                <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
                  {followUpScheduleList.map(({ app, config, daysRemaining, isOverdue }) => (
                    <div 
                      key={`fu-item-${app.id}`}
                      className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl space-y-3.5 hover:bg-slate-950 transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-bold text-white leading-tight">{app.company}</h4>
                          <p className="text-[9px] text-slate-500 mt-0.5">{app.position}</p>
                        </div>

                        {isOverdue ? (
                          <span className="inline-flex px-1.5 py-0.5 bg-red-950 border border-red-900/25 text-red-400 rounded text-[9px] font-black tracking-wider uppercase animate-pulse">
                            Overdue ⚠️
                          </span>
                        ) : (
                          <span className="inline-flex px-1.5 py-0.5 bg-indigo-950/60 text-indigo-400 rounded text-[9px] font-mono font-bold">
                            Due in {daysRemaining} days
                          </span>
                        )}
                      </div>

                      {/* Interactive Configuration sliders */}
                      <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-900/60 pt-2.5">
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-slate-500 font-mono">Interval Days</span>
                          <div className="flex items-center gap-2">
                            <input 
                              type="range" 
                              min="3" 
                              max="14" 
                              value={config.intervalDays}
                              onChange={(e) => handleUpdateFollowUpInterval(app.id, Number(e.target.value))}
                              className="w-20 accent-indigo-500 cursor-pointer"
                            />
                            <span className="font-mono font-bold text-slate-300">{config.intervalDays}d</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleFollowUpCompletedToday(app.id)}
                          className="px-2.5 py-1 bg-indigo-600/10 hover:bg-indigo-600 hover:text-white border border-indigo-500/20 text-[10px] text-indigo-300 font-bold rounded-lg cursor-pointer transition flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" /> Log Contact Today
                        </button>
                      </div>

                      {/* Quick action outreach templates buttons */}
                      <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between">
                        <span className="text-[9px] text-slate-400 font-medium">Ready Outreach templates:</span>
                        <button
                          onClick={() => handleOpenDetails(app)}
                          className="text-[9px] text-indigo-400 hover:text-indigo-300 font-bold underline flex items-center gap-0.5 cursor-pointer"
                        >
                          <Mail className="w-3 h-3" /> Outreach Assist &rarr;
                        </button>
                      </div>
                    </div>
                  ))}

                  {followUpScheduleList.length === 0 && (
                    <div className="py-12 text-center text-slate-600 text-xs font-mono max-w-xs mx-auto space-y-1">
                      <Clock className="w-6 h-6 mx-auto text-slate-800" />
                      <p>No active follow-up trackers.</p>
                      <p className="text-[10px] text-slate-600 font-light">Follow-up schedulers activate automatically once pipeline positions transition to the "Applied" or "Interviewing" state!</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* KANBAN BOARD VIEW (LEGACY GRAPHICAL STRUCT) */}
      {viewMode === 'board' && (
        <div className="space-y-6">
          {/* Filter bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/40 border border-slate-900 p-4 rounded-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <Filter className="w-4 h-4 text-indigo-400" /> 
              <span className="font-semibold mr-1">Filter pipeline status:</span>
              {["All", ...STATUSES].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-xl transition font-medium cursor-pointer ${
                    statusFilter === st ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/10" : "hover:text-white bg-slate-950 text-slate-400 border border-slate-850"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            
            <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-600" />
              Click on any position card to open its productivity cockpit
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start overflow-x-auto pb-4">
            {STATUSES.map((colStatus) => {
              const statusApps = filteredApps.filter((app) => app.status === colStatus);
              const isOver = draggedOverCol === colStatus;

              return (
                <div
                  key={colStatus}
                  onDragOver={(e) => handleDragOver(e, colStatus)}
                  onDragLeave={() => draggedOverCol === colStatus && setDraggedOverCol(null)}
                  onDrop={(e) => handleDrop(e, colStatus)}
                  className={`rounded-2xl border p-4 min-h-[500px] flex flex-col space-y-4 transition-all duration-300 ${
                    isOver 
                      ? "border-indigo-500 bg-indigo-950/20 ring-2 ring-indigo-500/20 scale-[1.01]" 
                      : "bg-slate-950 border-slate-900"
                  }`}
                >
                  {/* Column Title */}
                  <div className="flex items-center justify-between pb-2 border-b-2 border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${getStatusIndicatorDot(colStatus)}`} />
                      <h3 className="font-bold text-slate-300 text-xs uppercase tracking-wider">{colStatus}</h3>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-slate-900 border border-slate-850 text-slate-500 px-2 py-0.5 rounded-full">
                      {statusApps.length}
                    </span>
                  </div>

                  {/* Column Stack Cards */}
                  <div className="flex-1 space-y-3 overflow-y-auto max-h-[600px] pr-1">
                    {statusApps.length === 0 ? (
                      <div className="py-8 text-center text-slate-700 text-[11px] border border-dashed border-slate-900/60 rounded-xl">
                        Drop items here
                      </div>
                    ) : (
                      statusApps.map((app) => {
                        const { milestones } = parseNotesAndMetadata(app.notes || "");
                        const completedCount = milestones.filter(m => m.completed).length;

                        // Calculate inactive/idle days
                        const updatedDate = new Date(app.updatedAt || app.appliedDate || new Date().toISOString());
                        const today = new Date();
                        const diffTime = today.getTime() - updatedDate.getTime();
                        const daysIdle = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
                        const isIdle = daysIdle >= 7 && app.status !== "Offered" && app.status !== "Rejected";

                        return (
                          <div
                            key={app.id}
                            onClick={() => handleOpenDetails(app)}
                            draggable={true}
                            onDragStart={(e) => handleDragStart(e, app.id)}
                            onDragEnd={handleDragEnd}
                            className={`bg-slate-900/30 hover:bg-slate-900/80 border rounded-xl p-4 transition-all duration-300 group space-y-3 cursor-grab active:cursor-grabbing shadow-sm relative overflow-hidden ${
                              draggingId === app.id 
                                ? "opacity-35 border-dashed border-indigo-500" 
                                : "border-slate-900/80 hover:border-indigo-500/30"
                            }`}
                          >
                            {/* Left colored border bar */}
                            <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                              colStatus === "Interested" ? "bg-slate-700" :
                              colStatus === "Applied" ? "bg-indigo-500" :
                              colStatus === "Interviewing" ? "bg-cyan-500" :
                              colStatus === "Offered" ? "bg-emerald-500" : "bg-rose-500"
                            }`} />

                            <div className="flex justify-between items-start gap-2 pl-1.5">
                              <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-white text-xs truncate group-hover:text-indigo-400 transition flex items-center gap-1">
                                  <GripVertical className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-500/70 shrink-0 cursor-grab" />
                                  <span className="truncate">{app.position}</span>
                                </h4>
                                <p className="text-[11px] text-slate-400 truncate mt-0.5 font-medium pl-4.5">{app.company}</p>
                              </div>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteApplication(app.id);
                                }}
                                className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition cursor-pointer p-0.5 shrink-0"
                                title="Delete position"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Location / Salary */}
                            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500 font-mono pl-6">
                              {app.location && (
                                <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3 text-slate-600" /> {app.location}</span>
                              )}
                              {app.salary && (
                                <span className="flex items-center gap-0.5"><DollarSign className="w-3 h-3 text-emerald-600" /> {app.salary}</span>
                              )}
                            </div>

                            {/* Checklist mini stats */}
                            <div className="bg-slate-950/50 rounded-lg p-1.5 pl-2.5 ml-6 flex items-center justify-between text-[10px] text-slate-500 border border-slate-900/80">
                              <span className="flex items-center gap-1">
                                <CheckSquare className="w-3 h-3 text-indigo-400" /> Progress:
                              </span>
                              <span className="font-mono font-bold text-slate-300">
                                {completedCount}/{milestones.length}
                              </span>
                            </div>

                            {/* Footer deadline & idle tag */}
                            <div className="flex items-center justify-between gap-2 border-t border-slate-900/60 pt-2.5 pl-6">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-slate-600" />
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {app.deadline ? new Date(app.deadline).toLocaleDateString() : "No deadline"}
                                </span>
                              </div>

                              <div className="flex items-center gap-1">
                                {isIdle && (
                                  <span 
                                    className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-950/40 text-amber-400 border border-amber-900/30 flex items-center gap-0.5"
                                    title={`No updates for ${daysIdle} days! Click to plan an outreach update.`}
                                  >
                                    <Clock className="w-2.5 h-2.5 animate-pulse" /> Idle {daysIdle}d
                                  </span>
                                )}
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${getBadgeStyle(colStatus)}`}>
                                  {colStatus}
                                </span>
                              </div>
                            </div>

                          </div>
                        );
                      })
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-slate-950 border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
          {filteredApps.length === 0 ? (
            <div className="py-16 text-center text-slate-500 border-none text-xs">
              No positions matching criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/60 border-b border-slate-900 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-6 py-4">Position</th>
                    <th className="px-6 py-4">Company</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Milestones</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Salary info</th>
                    <th className="px-6 py-4">Deadline</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/40">
                  {filteredApps.map((app) => {
                    const { milestones } = parseNotesAndMetadata(app.notes || "");
                    const completedCount = milestones.filter(m => m.completed).length;

                    return (
                      <tr 
                        key={app.id} 
                        onClick={() => handleOpenDetails(app)}
                        className="hover:bg-slate-900/20 transition cursor-pointer"
                      >
                        <td className="px-6 py-4.5 font-bold text-white text-xs hover:text-indigo-400 transition">{app.position}</td>
                        <td className="px-6 py-4.5 font-medium text-slate-300">{app.company}</td>
                        <td className="px-6 py-4.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getBadgeStyle(app.status)}`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-6 py-4.5">
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <div className="w-16 bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-850">
                              <div 
                                className="bg-indigo-500 h-full transition-all" 
                                style={{ width: `${(completedCount / milestones.length) * 100}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-mono font-bold text-slate-400">{completedCount}/{milestones.length}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4.5 text-slate-400 font-mono">{app.location || "—"}</td>
                        <td className="px-6 py-4.5 text-emerald-400 font-bold font-mono">{app.salary || "—"}</td>
                        <td className="px-6 py-4.5 text-slate-400 font-mono">
                          {app.deadline ? new Date(app.deadline).toLocaleDateString() : "—"}
                        </td>
                        <td className="px-6 py-4.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => onDeleteApplication(app.id)}
                            className="p-1.5 text-slate-500 hover:text-red-400 transition cursor-pointer inline-flex items-center"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ACTIVE POSITION COCKPIT MODAL (GIGANTIC PRODUCTIVITY UPDATE) */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-850 rounded-2xl max-w-4xl w-full p-6 md:p-8 space-y-6 shadow-2xl animate-fade-in my-8">
            
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between border-b border-slate-850 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getBadgeStyle(selectedApp.status)}`}>
                    {selectedApp.status} Active State
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">ID: #{selectedApp.id.slice(0, 8)}</span>
                </div>
                <h2 className="text-xl font-extrabold text-white">
                  {selectedApp.position} at <span className="text-indigo-400">{selectedApp.company}</span>
                </h2>
              </div>
              
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-white bg-slate-950/60 border border-slate-850 hover:border-slate-700 w-8 h-8 rounded-xl flex items-center justify-center transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Workspace Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* LEFT COLUMN: Position details & checklist (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Core parameters Block */}
                <div className="bg-slate-950/50 rounded-2xl border border-slate-850 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Info className="w-4 h-4" /> Position Parameters
                    </h3>
                    <button
                      onClick={() => {
                        if (isEditingDetails) {
                          handleSaveAppDetails();
                        } else {
                          setIsEditingDetails(true);
                        }
                      }}
                      className="text-[11px] font-bold text-indigo-300 hover:text-indigo-400 flex items-center gap-1 cursor-pointer transition"
                    >
                      {isEditingDetails ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                      {isEditingDetails ? "Save Parameters" : "Edit Parameters"}
                    </button>
                  </div>

                  {isEditingDetails ? (
                    <div className="grid grid-cols-2 gap-4 text-xs text-slate-300">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-semibold">Company Name</label>
                        <input 
                          type="text" 
                          value={editCompany} 
                          onChange={(e) => setEditCompany(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-semibold">Role Position Title</label>
                        <input 
                          type="text" 
                          value={editPosition} 
                          onChange={(e) => setEditPosition(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-semibold">Salary/Compensation</label>
                        <input 
                          type="text" 
                          value={editSalary} 
                          onChange={(e) => setEditSalary(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-semibold">Location / Office Type</label>
                        <input 
                          type="text" 
                          value={editLocation} 
                          onChange={(e) => setEditLocation(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-semibold">Closing Deadline</label>
                        <input 
                          type="date" 
                          value={editDeadline} 
                          onChange={(e) => setEditDeadline(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-semibold">Original Job URL</label>
                        <input 
                          type="url" 
                          value={editUrl} 
                          onChange={(e) => setEditUrl(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono" 
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-xs border-t border-slate-900 pt-3">
                      <div>
                        <p className="text-[10px] text-slate-500 font-semibold uppercase">Company</p>
                        <p className="font-bold text-white mt-0.5">{selectedApp.company}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-semibold uppercase">Salary range</p>
                        <p className="font-bold text-emerald-400 mt-0.5 font-mono">{selectedApp.salary || "Not Specified"}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-semibold uppercase">Office Location</p>
                        <p className="font-medium text-slate-300 mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-500" /> {selectedApp.location || "Not specified"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-semibold uppercase">Application Deadline</p>
                        <p className="font-medium text-slate-300 mt-0.5 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" /> 
                          {selectedApp.deadline ? new Date(selectedApp.deadline).toLocaleDateString() : "Flexible / None"}
                        </p>
                      </div>
                      {selectedApp.url && (
                        <div className="col-span-2 border-t border-slate-900 pt-3">
                          <p className="text-[10px] text-slate-500 font-semibold uppercase">Direct Job Offer Link</p>
                          <a 
                            href={selectedApp.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="font-mono text-indigo-400 hover:text-indigo-300 mt-0.5 flex items-center gap-1 truncate cursor-pointer underline"
                          >
                            {selectedApp.url} <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Milestone Checklist Tracker */}
                <div className="bg-slate-950/50 rounded-2xl border border-slate-850 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                      <CheckSquare className="w-4 h-4" /> Goal Completion Checklist
                    </h3>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Real-time synchronized
                    </span>
                  </div>

                  <div className="space-y-3">
                    {parseNotesAndMetadata(selectedApp.notes || "").milestones.map((milestone, idx) => (
                      <div 
                        key={`modal-milestone-${idx}`}
                        onClick={() => handleToggleMilestone(selectedApp.id, idx)}
                        className="flex items-start gap-3 p-3 bg-slate-900/40 hover:bg-slate-900/80 border border-slate-900 rounded-xl cursor-pointer transition"
                      >
                        <button className="text-indigo-400 hover:text-indigo-300 mt-0.5 shrink-0">
                          {milestone.completed ? (
                            <CheckSquare className="w-4.5 h-4.5 fill-indigo-950/50" />
                          ) : (
                            <Square className="w-4.5 h-4.5 text-slate-755" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <p className={`text-xs font-medium leading-tight ${milestone.completed ? "text-slate-500 line-through" : "text-white"}`}>
                            {milestone.text}
                          </p>
                          <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                            {milestone.completed ? "Goal Met" : "Requires Action"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Custom Task Form inside Cockpit */}
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const inputElement = e.currentTarget.elements.namedItem("milestoneText") as HTMLInputElement;
                      if (inputElement && inputElement.value.trim()) {
                        handleAddCustomTask(selectedApp.id, inputElement.value);
                        inputElement.value = "";
                      }
                    }}
                    className="flex gap-2 pt-2"
                  >
                    <input 
                      type="text" 
                      name="milestoneText"
                      placeholder="Add another custom target goal..."
                      className="flex-1 bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                    />
                    <button 
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer transition"
                    >
                      Add Goal
                    </button>
                  </form>
                </div>

                {/* Interactive Status Timeline & transitions */}
                <div className="bg-slate-950/50 rounded-2xl border border-slate-850 p-5 space-y-4">
                  <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" /> Pipeline Stage Transition
                  </h3>
                  
                  <div className="grid grid-cols-5 gap-2 pt-1">
                    {STATUSES.map((st) => {
                      const isActive = selectedApp.status === st;
                      return (
                        <button
                          key={st}
                          onClick={() => handleModalStatusTransition(st)}
                          className={`py-2 px-1.5 rounded-xl text-[10px] font-bold text-center border transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                            isActive 
                              ? "bg-indigo-600/10 border-indigo-500 text-white shadow-md shadow-indigo-500/5" 
                              : "bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-350 hover:border-slate-705"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-indigo-400" : "bg-slate-700"}`} />
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: Notes & Follow-up outreach configurations (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Structured Notes Area */}
                <div className="bg-slate-950/50 rounded-2xl border border-slate-850 p-5 space-y-3 flex flex-col h-[280px]">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Edit3 className="w-4 h-4" /> Application Notes log
                    </h3>
                  </div>

                  <textarea
                    value={editNotesText}
                    onChange={(e) => {
                      setEditNotesText(e.target.value);
                      const { milestones, followupConfig } = parseNotesAndMetadata(selectedApp.notes || "");
                      const serialized = serializeNotesAll(e.target.value, milestones, followupConfig);
                      onUpdateApplication(selectedApp.id, { notes: serialized });
                    }}
                    placeholder="Write recruiter emails, interview notes, feedback loops, or study targets here..."
                    className="flex-1 w-full bg-slate-900 border border-slate-850 rounded-xl p-3 text-xs text-white outline-none focus:border-indigo-500 resize-none font-sans"
                  />
                  <div className="text-[10px] text-slate-500 italic font-mono flex justify-between">
                    <span>* Saves instantly</span>
                  </div>
                </div>

                {/* Schedulers & Templates inside Cockpit */}
                <div className="bg-slate-950/50 rounded-2xl border border-slate-850 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-4 h-4" /> Follow-up Outreach Plan
                    </h3>
                  </div>

                  <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850/60 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300 font-semibold">Reminder frequency:</span>
                      <span className="text-xs font-mono font-bold text-indigo-400">
                        Every {parseNotesAndMetadata(selectedApp.notes || "").followupConfig.intervalDays} Days
                      </span>
                    </div>

                    <div className="flex gap-2">
                      {[3, 5, 7, 10, 14].map(daysOption => {
                        const activeDays = parseNotesAndMetadata(selectedApp.notes || "").followupConfig.intervalDays === daysOption;
                        return (
                          <button
                            key={`days-btn-${daysOption}`}
                            onClick={() => handleUpdateFollowUpInterval(selectedApp.id, daysOption)}
                            className={`flex-1 py-1 text-[10px] font-mono font-bold border rounded-lg cursor-pointer transition ${
                              activeDays 
                                ? "bg-indigo-650 border-indigo-550 text-white" 
                                : "bg-slate-950 hover:bg-slate-900 border-slate-850 text-slate-400"
                            }`}
                          >
                            {daysOption}d
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => handleFollowUpCompletedToday(selectedApp.id)}
                      className="w-full py-2 bg-indigo-650 hover:bg-indigo-550 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-4 h-4" /> Log Contact Made Today
                    </button>
                  </div>

                  {/* Outreach Helper Templates */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Outreach Helpers</h4>
                    {getOutreachTemplates(selectedApp).map((temp) => (
                      <div key={`modal-temp-${temp.id}`} className="bg-slate-900/80 border border-slate-850 rounded-xl p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-white text-[11px]">{temp.title}</h5>
                          <button
                            onClick={() => handleCopyText(temp.text, temp.id)}
                            className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                          >
                            {copiedType === temp.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" /> Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="bg-slate-950 border border-slate-900 rounded-lg p-2.5 text-[9px] text-slate-300 font-mono whitespace-pre-wrap overflow-x-auto leading-relaxed max-h-[140px]">
                          {temp.text}
                        </pre>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

      {/* CREATE NEW TRACK POSITION MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-850 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <h3 className="font-bold text-white text-base flex items-center gap-1.5">
                <Briefcase className="w-5 h-5 text-indigo-400" /> Track Position Pipeline
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white bg-slate-950/60 border border-slate-850 hover:border-slate-700 w-6 h-6 rounded-lg flex items-center justify-center transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs text-slate-300">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                    placeholder="e.g. Stripe"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Role Title *</label>
                  <input
                    type="text"
                    required
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                    placeholder="e.g. Backend Intern"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Pipeline State</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as JobStatus)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white cursor-pointer outline-none focus:border-indigo-500"
                  >
                    {STATUSES.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Salary / Comp</label>
                  <input
                    type="text"
                    value={newSalary}
                    onChange={(e) => setNewSalary(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white outline-none font-mono focus:border-indigo-500"
                    placeholder="e.g. $120k"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Closing Deadline</label>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Location</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                    placeholder="e.g. Remote, NY"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Job Link</label>
                  <input
                    type="url"
                    value={newJobUrl}
                    onChange={(e) => setNewJobUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white outline-none focus:border-indigo-500"
                    placeholder="e.g. stripe.com/careers/..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Quick Application notes</label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white outline-none resize-none focus:border-indigo-500"
                  placeholder="Notes about contacts, recruiter feedback, questions asked..."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl cursor-pointer shadow-lg shadow-indigo-500/10"
                >
                  Save Tracked Position
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
