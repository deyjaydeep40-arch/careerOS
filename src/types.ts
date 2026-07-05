/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface ContactInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  grade?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string;
  url?: string;
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  summary: string;
  contactInfo: ContactInfo;
  experience: Experience[];
  education: Education[];
  projects: Project[];
  skills: string[]; // comma-separated or string list
  languages: string[];
  template: 'modern' | 'classic' | 'elegant' | 'tech';
  updatedAt: string;
}

export type JobStatus = 'Interested' | 'Applied' | 'Interviewing' | 'Offered' | 'Rejected';

export interface TrackingHistory {
  status: JobStatus;
  date: string;
  note?: string;
}

export interface JobApplication {
  id: string;
  userId: string;
  company: string;
  position: string;
  status: JobStatus;
  salary?: string;
  location: string;
  url?: string;
  notes?: string;
  appliedDate: string;
  deadline?: string;
  history: TrackingHistory[];
  updatedAt: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: 'Technical' | 'Behavioral' | 'Resume-Specific' | 'General';
  answerSuggestion: string;
  userAnswer?: string;
  aiFeedback?: string;
  score?: number; // 0-100 score of user's answer
}

export interface InterviewPrepSession {
  id: string;
  userId: string;
  role: string;
  company: string;
  jobDescription?: string;
  questions: InterviewQuestion[];
  createdAt: string;
}

export interface ATSMatchResult {
  id: string;
  userId: string;
  jobTitle: string;
  company: string;
  matchScore: number;
  keywordAnalysis: {
    matchedKeywords: string[];
    missingKeywords: string[];
  };
  suggestions: string[];
  resumeTitle: string;
  createdAt: string;
}

export interface DashboardStats {
  totalJobs: number;
  interviewRate: number; // percentage
  averageAtsScore: number;
  upcomingDeadlinesCount: number;
  statusBreakdown: {
    Interested: number;
    Applied: number;
    Interviewing: number;
    Offered: number;
    Rejected: number;
  };
  atsHistory: {
    date: string;
    score: number;
  }[];
  recentActivity: {
    id: string;
    type: 'resume_create' | 'job_add' | 'ats_match' | 'interview_prep' | 'status_change';
    title: string;
    description: string;
    timestamp: string;
  }[];
}
