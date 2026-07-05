/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Express app
const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI features will fall back to mock content.");
}

// ----------------------------------------------------
// DATABASE LAYER (Local JSON Persistence)
// ----------------------------------------------------
const DB_PATH = path.join(process.cwd(), "db.json");

interface DatabaseSchema {
  users: any[];
  resumes: any[];
  jobApplications: any[];
  atsMatches: any[];
  interviewPrepSessions: any[];
}

const DEFAULT_USER_ID = "deyjaydeep40";
const DEFAULT_USER_EMAIL = "deyjaydeep40@gmail.com";

// High-quality realistic mock data
const INITIAL_DB: DatabaseSchema = {
  users: [
    {
      id: DEFAULT_USER_ID,
      email: DEFAULT_USER_EMAIL,
      name: "Jaydeep Dey",
      role: "Software Engineer",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      createdAt: new Date().toISOString(),
    },
  ],
  resumes: [
    {
      id: "resume-1",
      userId: DEFAULT_USER_ID,
      title: "Full-Stack Developer Resume",
      summary: "Passionate early-career full-stack developer with 1+ years of internship experience building scalable web applications. Skilled in React, TypeScript, Node.js, and SQL. Driven to write clean, maintainable code and design elegant user experiences.",
      template: "modern",
      updatedAt: new Date().toISOString(),
      contactInfo: {
        name: "Jaydeep Dey",
        email: DEFAULT_USER_EMAIL,
        phone: "+1 (555) 019-2834",
        location: "San Francisco, CA",
        linkedin: "linkedin.com/in/jaydeepdey",
        github: "github.com/jaydeepdey",
        portfolio: "jaydeepdey.dev",
      },
      experience: [
        {
          id: "exp-1",
          company: "SaaSify Tech",
          position: "Frontend Engineering Intern",
          startDate: "2025-06",
          endDate: "2025-12",
          current: false,
          description: "• Built and optimized 15+ reusable React components using TypeScript and Tailwind CSS, reducing bundle sizes by 12%.\n• Collaborated with designers to implement dynamic analytics dashboards displaying complex charts using Recharts.\n• Refactored API fetching modules using React Query, leading to a 30% reduction in average page load speeds."
        },
        {
          id: "exp-2",
          company: "CodeLab Systems",
          position: "Junior Web Developer",
          startDate: "2026-01",
          endDate: "",
          current: true,
          description: "• Developing and supporting core features of an Express-based client management portal utilized by 2,000+ daily active users.\n• Designing structured relational database schemas and executing migration procedures using PostgreSQL.\n• Participating in weekly agile standups, feature grooms, and codebase peer reviews."
        }
      ],
      education: [
        {
          id: "edu-1",
          institution: "University of California, Berkeley",
          degree: "Bachelor of Science",
          fieldOfStudy: "Computer Science",
          startDate: "2022-09",
          endDate: "2026-05",
          grade: "3.8 GPA"
        }
      ],
      projects: [
        {
          id: "proj-1",
          name: "TaskHub Planner",
          description: "A collaborative project board featuring real-time drag-and-drop lists, instant task status synchronizations, and custom activity history trails.",
          technologies: "React, Node.js, Express, Socket.io, Tailwind CSS",
          url: "github.com/jaydeepdey/taskhub"
        },
        {
          id: "proj-2",
          name: "Weatherville Analytics",
          description: "A gorgeous weather forecasting dashboard with geographical search autocomplete and historical visual data charts.",
          technologies: "TypeScript, Vite, OpenWeather API, Recharts",
          url: "weatherville.io"
        }
      ],
      skills: ["React", "TypeScript", "Node.js", "Express", "Tailwind CSS", "JavaScript", "HTML/CSS", "PostgreSQL", "MongoDB", "Git", "REST APIs", "Agile Methodologies"],
      languages: ["English", "Hindi", "Bengali"]
    }
  ],
  jobApplications: [
    {
      id: "job-1",
      userId: DEFAULT_USER_ID,
      company: "Stripe",
      position: "Associate Software Engineer",
      status: "Interviewing",
      salary: "$125,000",
      location: "San Francisco, CA (Hybrid)",
      url: "stripe.com/careers",
      notes: "First-round technical assessment cleared. Designing API routes. Behavioral session coming up next Tuesday!",
      appliedDate: "2026-06-12",
      deadline: "2026-07-10",
      history: [
        { status: "Interested", date: "2026-06-01", note: "Excited about their billing core team!" },
        { status: "Applied", date: "2026-06-12", note: "Submitted custom resume tailored to payment gateways." },
        { status: "Interviewing", date: "2026-06-25", note: "Cleared initial code signal assessment with score of 810." }
      ],
      updatedAt: new Date().toISOString()
    },
    {
      id: "job-2",
      userId: DEFAULT_USER_ID,
      company: "Linear",
      position: "Frontend Engineer",
      status: "Applied",
      salary: "$140,000",
      location: "Remote (Global)",
      url: "linear.app/careers",
      notes: "Tailored my resume around modern web animation performance and design system contributions.",
      appliedDate: "2026-06-28",
      deadline: "2026-07-20",
      history: [
        { status: "Interested", date: "2026-06-20", note: "Incredible design-led product. High bar." },
        { status: "Applied", date: "2026-06-28", note: "Applied with elegant template design resume." }
      ],
      updatedAt: new Date().toISOString()
    },
    {
      id: "job-3",
      userId: DEFAULT_USER_ID,
      company: "Vercel",
      position: "Junior Developer Advocate",
      status: "Interested",
      salary: "$110,000",
      location: "Remote (US)",
      url: "vercel.com/careers",
      notes: "Need to make a 2-minute video about React Server Components if I decide to apply.",
      appliedDate: "",
      deadline: "2026-08-01",
      history: [
        { status: "Interested", date: "2026-07-02", note: "Fits my skills in developer tooling and speaking." }
      ],
      updatedAt: new Date().toISOString()
    },
    {
      id: "job-4",
      userId: DEFAULT_USER_ID,
      company: "Airbnb",
      position: "Software Engineer (New Grad)",
      status: "Offered",
      salary: "$135,000",
      location: "Seattle, WA (Hybrid)",
      url: "airbnb.com/careers",
      notes: "Received official written offer letter! Salary breakdown matches initial discussions. Reviewing relocation packages.",
      appliedDate: "2026-05-10",
      deadline: "2026-07-15",
      history: [
        { status: "Applied", date: "2026-05-10", note: "New grad portal submission." },
        { status: "Interviewing", date: "2026-05-28", note: "Rounds 1 & 2 completed." },
        { status: "Offered", date: "2026-07-01", note: "Received verbal offer from HR director!" }
      ],
      updatedAt: new Date().toISOString()
    }
  ],
  atsMatches: [
    {
      id: "match-1",
      userId: DEFAULT_USER_ID,
      jobTitle: "Associate Software Engineer",
      company: "Stripe",
      matchScore: 84,
      keywordAnalysis: {
        matchedKeywords: ["React", "TypeScript", "Node.js", "Express", "PostgreSQL", "Git", "REST APIs", "Agile"],
        missingKeywords: ["Payment Processing", "Billing", "System Design", "Unit Testing", "OAuth"]
      },
      suggestions: [
        "Include details about a project using mock billing/payment forms to address 'Payment Processing'.",
        "Add 'Jest' or 'Testing Library' if you have unit testing experience to satisfy 'Unit Testing'.",
        "Elaborate on how your database scaling works under experience #2 to suggest 'System Design' familiarity."
      ],
      resumeTitle: "Full-Stack Developer Resume",
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  interviewPrepSessions: [
    {
      id: "session-1",
      userId: DEFAULT_USER_ID,
      role: "Associate Software Engineer",
      company: "Stripe",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      questions: [
        {
          id: "q-1",
          category: "Technical",
          question: "How would you design an API route that handles recurring billing webhooks from Stripe securely?",
          answerSuggestion: "1. Verify the Stripe webhook signature to prevent spoofing.\n2. Idempotency: Keep a record of processed event IDs in your database to prevent double processing.\n3. Return a quick 200 response to Stripe, then process the webhook asynchronously.\n4. Graceful fallbacks: If updates fail, log the event for review.",
          userAnswer: "I would check the request header for the signature using Express, verify it with Stripe's library, and then update my database. I'll make sure to return a 200 status code quickly.",
          aiFeedback: "Excellent foundation! Your answer correctly identifies signature verification and returning a rapid 200 response. To make it pristine, mention processing events asynchronously (queues) and ensuring webhook idempotency to prevent double-charging or duplicate updates.",
          score: 88
        },
        {
          id: "q-2",
          category: "Behavioral",
          question: "Tell me about a time you had to optimize a slow application page or query. What was your process?",
          answerSuggestion: "1. Measure: Identify the bottleneck using Chrome DevTools or PG logs.\n2. Isolate: Test variables like fetch count, heavy components, or missing indices.\n3. Implement: Optimize code (memoization, lazy loading) or add database indexing.\n4. Verify: Compare previous benchmarks to verify actual performance improvements.",
          userAnswer: "",
          aiFeedback: "",
          score: 0
        }
      ]
    }
  ]
};

// Database state
let db: DatabaseSchema = { ...INITIAL_DB };

// Read from local file if it exists
function loadDatabase() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      db = JSON.parse(raw);
      console.log("Database successfully loaded from db.json");
    } else {
      fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2));
      console.log("Database file db.json created with initial sample data.");
    }
  } catch (err) {
    console.error("Failed to load or initialize db.json:", err);
  }
}

// Write database to file
function saveDatabase() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error("Failed to save db.json:", err);
  }
}

// Load database immediately
loadDatabase();

// ----------------------------------------------------
// MIDDLEWARE TO EXTRACT OR ASSUME USER ID
// ----------------------------------------------------
const getAuthUser = (req: express.Request) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    const user = db.users.find((u) => u.id === token || u.email === token);
    if (user) return user;
  }
  // Default fallback to keep things running instantly
  return db.users[0];
};

// ----------------------------------------------------
// AUTH ENDPOINTS
// ----------------------------------------------------
app.post("/api/auth/register", (req, res) => {
  const { name, email, role, isUpdate } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  const existingUser = db.users.find((u) => u.email === email);
  if (existingUser) {
    if (isUpdate) {
      existingUser.name = name;
      existingUser.role = role || existingUser.role;
      saveDatabase();
    }
    return res.json({ user: existingUser, token: existingUser.id });
  }

  const newUser = {
    id: "user-" + Math.random().toString(36).substring(2, 9),
    email,
    name,
    role: role || "Software Engineer",
    avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveDatabase();

  res.status(201).json({ user: newUser, token: newUser.id });
});

app.post("/api/auth/login", (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (user) {
    res.json({ user, token: user.id });
  } else {
    // Auto register for seamless demo UX
    const newUser = {
      id: "user-" + Math.random().toString(36).substring(2, 9),
      email,
      name: email.split("@")[0].toUpperCase(),
      role: "Software Engineer",
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDatabase();
    res.json({ user: newUser, token: newUser.id });
  }
});

app.get("/api/auth/me", (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json({ user });
});

// ----------------------------------------------------
// RESUME BUILDER ENDPOINTS
// ----------------------------------------------------
app.get("/api/resumes", (req, res) => {
  const user = getAuthUser(req);
  const userResumes = db.resumes.filter((r) => r.userId === user.id);
  res.json(userResumes);
});

app.post("/api/resumes", (req, res) => {
  const user = getAuthUser(req);
  const resumeData = req.body;

  const newResume = {
    ...resumeData,
    id: "resume-" + Math.random().toString(36).substring(2, 9),
    userId: user.id,
    updatedAt: new Date().toISOString(),
  };

  db.resumes.push(newResume);
  saveDatabase();

  res.status(201).json(newResume);
});

app.put("/api/resumes/:id", (req, res) => {
  const user = getAuthUser(req);
  const resumeId = req.params.id;
  const index = db.resumes.findIndex((r) => r.id === resumeId && r.userId === user.id);

  if (index === -1) {
    return res.status(404).json({ error: "Resume not found" });
  }

  db.resumes[index] = {
    ...db.resumes[index],
    ...req.body,
    userId: user.id, // lock owner
    updatedAt: new Date().toISOString(),
  };

  saveDatabase();
  res.json(db.resumes[index]);
});

app.delete("/api/resumes/:id", (req, res) => {
  const user = getAuthUser(req);
  const resumeId = req.params.id;
  const initialLength = db.resumes.length;
  db.resumes = db.resumes.filter((r) => !(r.id === resumeId && r.userId === user.id));

  if (db.resumes.length === initialLength) {
    return res.status(404).json({ error: "Resume not found or unauthorized" });
  }

  saveDatabase();
  res.json({ success: true });
});

// ----------------------------------------------------
// JOB TRACKER ENDPOINTS
// ----------------------------------------------------
app.get("/api/jobs", (req, res) => {
  const user = getAuthUser(req);
  const userJobs = db.jobApplications.filter((j) => j.userId === user.id);
  res.json(userJobs);
});

app.post("/api/jobs", (req, res) => {
  const user = getAuthUser(req);
  const jobData = req.body;

  const newJob = {
    id: "job-" + Math.random().toString(36).substring(2, 9),
    userId: user.id,
    company: jobData.company || "Unnamed Company",
    position: jobData.position || "Software Engineer",
    status: jobData.status || "Interested",
    salary: jobData.salary || "",
    location: jobData.location || "Remote",
    url: jobData.url || "",
    notes: jobData.notes || "",
    appliedDate: jobData.appliedDate || "",
    deadline: jobData.deadline || "",
    history: [
      {
        status: jobData.status || "Interested",
        date: new Date().toISOString().split("T")[0],
        note: "Job tracked",
      },
    ],
    updatedAt: new Date().toISOString(),
  };

  db.jobApplications.push(newJob);
  saveDatabase();

  res.status(201).json(newJob);
});

app.put("/api/jobs/:id", (req, res) => {
  const user = getAuthUser(req);
  const jobId = req.params.id;
  const index = db.jobApplications.findIndex((j) => j.id === jobId && j.userId === user.id);

  if (index === -1) {
    return res.status(404).json({ error: "Job application not found" });
  }

  const existingJob = db.jobApplications[index];
  const updatedData = req.body;

  const statusChanged = updatedData.status && updatedData.status !== existingJob.status;
  const history = [...(existingJob.history || [])];

  if (statusChanged) {
    history.push({
      status: updatedData.status,
      date: new Date().toISOString().split("T")[0],
      note: updatedData.statusNotes || `Status updated to ${updatedData.status}`,
    });
  }

  db.jobApplications[index] = {
    ...existingJob,
    ...updatedData,
    history,
    userId: user.id,
    updatedAt: new Date().toISOString(),
  };

  saveDatabase();
  res.json(db.jobApplications[index]);
});

app.delete("/api/jobs/:id", (req, res) => {
  const user = getAuthUser(req);
  const jobId = req.params.id;
  const initialLength = db.jobApplications.length;
  db.jobApplications = db.jobApplications.filter((j) => !(j.id === jobId && j.userId === user.id));

  if (db.jobApplications.length === initialLength) {
    return res.status(404).json({ error: "Job application not found" });
  }

  saveDatabase();
  res.json({ success: true });
});

// ----------------------------------------------------
// DYNAMIC LIVE JOB BOARD EXPLORER (AI Search Grounding Integration)
// ----------------------------------------------------
app.get("/api/jobs/search", async (req, res) => {
  const q = (req.query.q || "").toString().trim();
  const l = (req.query.l || "").toString().trim();

  // High quality default seed data matching the queries
  const mockPostings = [
    {
      id: "live-1",
      position: `${q || "Senior Frontend"} Developer`,
      company: "Stripe",
      location: l || "Remote, US",
      salary: "$130,000 - $160,000",
      source: "LinkedIn",
      url: `https://www.linkedin.com/jobs/search?keywords=${encodeURIComponent(q || "Frontend")}`,
      description: "Looking for an engineering lead to join our Core Dashboard and merchant experience teams. Focus on clean React, strict typed systems, state design patterns and accessible components.",
      skills: ["React", "TypeScript", "Tailwind CSS", "Redux"]
    },
    {
      id: "live-2",
      position: `Software Engineer - ${q || "Backend"}`,
      company: "Google",
      location: l || "Mountain View, CA",
      salary: "$150,000 - $190,000",
      source: "LinkedIn",
      url: `https://www.linkedin.com/jobs/search?keywords=${encodeURIComponent(q || "Backend")}`,
      description: "Join the core search infra or developer platform systems. Must have solid data structures fundamentals, multi-threading or cloud container experiences, and fluent Python/Go skills.",
      skills: ["Go", "Python", "Cloud Platforms", "Docker"]
    },
    {
      id: "live-3",
      position: `${q || "Full Stack"} Engineer`,
      company: "Vercel",
      location: l || "Remote, Worldwide",
      salary: "$140,000 - $170,000",
      source: "Indeed",
      url: `https://www.indeed.com/jobs?q=${encodeURIComponent(q || "Full Stack")}`,
      description: "Help craft the future of web deployment and serverless caching frameworks. Deep Next.js competency, React server components, Edge capabilities, and web performance optimization.",
      skills: ["Next.js", "React", "Node.js", "Serverless"]
    },
    {
      id: "live-4",
      position: `Staff Engineer (${q || "System Design"})`,
      company: "GitHub",
      location: l || "Remote, US",
      salary: "$165,000 - $210,000",
      source: "LinkedIn",
      url: `https://www.linkedin.com/jobs/search?keywords=${encodeURIComponent(q || "Staff")}`,
      description: "Scaling modern repositories operations and workflows automations. Maintain, refactor, and build robust API services supporting 100M+ global developers.",
      skills: ["Git", "Rails", "REST APIs", "CI/CD"]
    },
    {
      id: "live-5",
      position: `Database Developer - ${q || "Relational SQL"}`,
      company: "Supabase",
      location: l || "Remote, Worldwide",
      salary: "$120,000 - $150,000",
      source: "LinkedIn",
      url: `https://www.linkedin.com/jobs/search?keywords=${encodeURIComponent(q || "Database")}`,
      description: "Design clustering systems, real-time client socket syncing layers, and open source integration middleware surrounding cloud hosted PostgreSQL databases.",
      skills: ["PostgreSQL", "Go", "Rust", "Database Security"]
    }
  ];

  if (!ai) {
    console.log("No AI SDK active. Serving premium mock active postings.");
    return res.json(mockPostings);
  }

  try {
    const prompt = `Perform a real Google Search to find exactly 6 genuine, active, real job listings matching the query: "${q || "Software Developer"}" in location: "${l || "Remote"}".
Ensure you search on top hiring portals such as LinkedIn, Indeed, Glassdoor, and ziprecruiter.
For each real job listing, you must extract:
1. title: The exact job role title.
2. company: The name of the company hiring.
3. location: The specific location (e.g., "Remote, US" or "San Francisco, CA").
4. salary: Specify the range found, or provide a realistic estimate if not stated (e.g. "$115,000 - $145,000").
5. source: The platform source ("LinkedIn", "Indeed", "Glassdoor").
6. url: The absolute URL link to the official posting or company careers platform.
7. description: A professional 2-3 sentence summary explaining the role core requirements.
8. skills: An array of 4-5 key programming languages or technical tools required.

Return the real findings as a structured JSON array.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["title", "company", "location", "salary", "source", "url", "description", "skills"],
            properties: {
              title: { type: Type.STRING },
              company: { type: Type.STRING },
              location: { type: Type.STRING },
              salary: { type: Type.STRING },
              source: { type: Type.STRING },
              url: { type: Type.STRING },
              description: { type: Type.STRING },
              skills: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          }
        }
      }
    });

    const outputText = response.text || "";
    if (outputText.trim()) {
      const parsedResults = JSON.parse(outputText.trim());
      if (Array.isArray(parsedResults) && parsedResults.length > 0) {
        // Map keys to the exact properties required by the client-side component
        const mappedResults = parsedResults.map((job: any, idx: number) => ({
          id: `live-${idx + 1}-${Math.random().toString(36).substring(2, 5)}`,
          position: job.title,
          company: job.company,
          location: job.location,
          salary: job.salary,
          source: job.source,
          url: job.url,
          description: job.description,
          skills: job.skills
        }));
        return res.json(mappedResults);
      }
    }

    res.json(mockPostings);
  } catch (err) {
    console.error("AI Live job search failed:", err);
    res.json(mockPostings); // graceful fallback to high quality postings
  }
});

// ----------------------------------------------------
// ATS JOB MATCHER ENDPOINT (AI Powered)
// ----------------------------------------------------
app.post("/api/jobs/match", async (req, res) => {
  const user = getAuthUser(req);
  const { resumeId, jobTitle, company, jobDescription } = req.body;

  if (!resumeId || !jobDescription) {
    return res.status(400).json({ error: "Resume ID and Job Description are required." });
  }

  const resume = db.resumes.find((r) => r.id === resumeId && r.userId === user.id);
  if (!resume) {
    return res.status(404).json({ error: "Resume not found." });
  }

  // 1. If AI is not available, return a highly high-quality mock analysis
  if (!ai) {
    console.log("No AI SDK active. Generating premium mock analysis...");
    const mockScore = Math.floor(Math.random() * 20) + 65; // 65 to 85
    const mockKeywordsMatched = resume.skills.slice(0, 5);
    const mockKeywordsMissing = ["System Design", "Unit Testing", "AWS Cloud", "OAuth 2.0"].filter(
      (k) => !resume.skills.map((s: string) => s.toLowerCase()).includes(k.toLowerCase())
    );

    const matchResult = {
      id: "match-" + Math.random().toString(36).substring(2, 9),
      userId: user.id,
      jobTitle: jobTitle || "Target Role",
      company: company || "Target Company",
      matchScore: mockScore,
      keywordAnalysis: {
        matchedKeywords: mockKeywordsMatched,
        missingKeywords: mockKeywordsMissing,
      },
      suggestions: [
        `Introduce a bullet under experience demonstrating 'Unit Testing' or test automation principles.`,
        `Add 'AWS Cloud' or deployment experience under your projects category.`,
        `Synthesize how you approach 'System Design' in building API structures.`,
      ],
      resumeTitle: resume.title,
      createdAt: new Date().toISOString(),
    };

    db.atsMatches.push(matchResult);
    saveDatabase();
    return res.json(matchResult);
  }

  try {
    // Stringify resume contents for the prompt
    const resumeString = `
Title: ${resume.title}
Summary: ${resume.summary}
Skills: ${resume.skills.join(", ")}
Experience:
${resume.experience
  .map(
    (e: any) =>
      `- ${e.position} at ${e.company} (${e.startDate} to ${e.endDate || "Present"}): ${e.description}`
  )
  .join("\n")}
Projects:
${resume.projects.map((p: any) => `- ${p.name}: ${p.description} (Tech: ${p.technologies})`).join("\n")}
`;

    // Prompt to Gemini 3.5 Flash for structured JSON response
    const prompt = `
Analyze the following resume against the given job description to compute an ATS compatibility match.
Provide a structured assessment including:
1. matchScore: A compatibility percentage score between 0 and 100 based on keyword overlaps and alignment.
2. matchedKeywords: Keywords and skills found in both the resume and the job description.
3. missingKeywords: Key terminology, credentials, or technologies required by the job description but absent or weak on the resume.
4. suggestions: 3 actionable, specific bullets suggesting changes to the resume (e.g., adding specific skills or revising experience descriptions).

Resume Data:
${resumeString}

Job Description:
${jobDescription}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["matchScore", "matchedKeywords", "missingKeywords", "suggestions"],
          properties: {
            matchScore: {
              type: Type.INTEGER,
              description: "The ATS compatibility score, integer from 0 to 100.",
            },
            matchedKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of matched keywords/skills found in both the resume and job description.",
            },
            missingKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of missing keywords/skills required in the job description but missing in the resume.",
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Actionable, tailored suggestions for the user to optimize their resume for this role.",
            },
          },
        },
      },
    });

    const outputText = response.text || "{}";
    const result = JSON.parse(outputText);

    const matchResult = {
      id: "match-" + Math.random().toString(36).substring(2, 9),
      userId: user.id,
      jobTitle: jobTitle || "Target Role",
      company: company || "Target Company",
      matchScore: result.matchScore || 70,
      keywordAnalysis: {
        matchedKeywords: result.matchedKeywords || [],
        missingKeywords: result.missingKeywords || [],
      },
      suggestions: result.suggestions || ["Optimize resume formatting and keyword density."],
      resumeTitle: resume.title,
      createdAt: new Date().toISOString(),
    };

    db.atsMatches.push(matchResult);
    saveDatabase();

    res.json(matchResult);
  } catch (err) {
    console.error("AI ATS Match failed:", err);
    res.status(500).json({ error: "Failed to analyze with AI. Try again or check API logs." });
  }
});

// ----------------------------------------------------
// INTERVIEW PREPARATION ENDPOINTS (AI Powered)
// ----------------------------------------------------
app.get("/api/interview/sessions", (req, res) => {
  const user = getAuthUser(req);
  const userSessions = db.interviewPrepSessions.filter((s) => s.userId === user.id);
  res.json(userSessions);
});

app.post("/api/interview/prep", async (req, res) => {
  const user = getAuthUser(req);
  const { resumeId, role, company, jobDescription } = req.body;

  if (!role || !company) {
    return res.status(400).json({ error: "Role and company are required." });
  }

  let resumeText = "";
  if (resumeId) {
    const resume = db.resumes.find((r) => r.id === resumeId && r.userId === user.id);
    if (resume) {
      resumeText = `Skills: ${resume.skills.join(", ")}\nSummary: ${resume.summary}\nProjects: ${resume.projects.map(p => p.name + ": " + p.description).join("; ")}`;
    }
  }

  // Fallback to high quality mock questions if no API active
  if (!ai) {
    const mockQuestions = [
      {
        id: "q-mock-1",
        question: `Why do you want to join ${company} as a ${role}?`,
        category: "General" as const,
        answerSuggestion: "Express alignment with their core engineering culture, products, and mission. Relate back to your projects or background."
      },
      {
        id: "q-mock-2",
        question: `Explain how you would handle an API load spike in a full-stack system.`,
        category: "Technical" as const,
        answerSuggestion: "Implement caching strategies, configure load balancing, use database indexing, and employ rate limiters."
      },
      {
        id: "q-mock-3",
        question: `Tell me about a challenging technical trade-off you had to make in one of your projects.`,
        category: "Resume-Specific" as const,
        answerSuggestion: "Use the STAR method: Situation, Task, Action, Result. Highlight the alternative designs and why you selected the winner."
      },
      {
        id: "q-mock-4",
        question: `What is your approach to resolving technical disputes or merge conflict blocks with peers?`,
        category: "Behavioral" as const,
        answerSuggestion: "Listen objectively, look at factual merits/benchmarks, propose small spikes to test alternatives, and align on project goals."
      }
    ];

    const newSession = {
      id: "session-" + Math.random().toString(36).substring(2, 9),
      userId: user.id,
      role,
      company,
      jobDescription: jobDescription || "",
      questions: mockQuestions,
      createdAt: new Date().toISOString()
    };

    db.interviewPrepSessions.push(newSession);
    saveDatabase();
    return res.status(201).json(newSession);
  }

  try {
    const prompt = `
Generate a list of 4 high-quality, professional interview questions custom-tailored for a candidate interviewing for the role of "${role}" at "${company}".
The questions must align with:
- The candidate's resume (if provided): ${resumeText || "No resume details available"}
- The job description (if provided): ${jobDescription || "No job description details available"}

Each question must include:
1. question: The actual question to ask.
2. category: Must be 'Technical', 'Behavioral', 'Resume-Specific', or 'General'.
3. answerSuggestion: A checklist or suggested strategy for answering correctly.

Ensure at least 1 Technical, 1 Behavioral, and 1 Resume-Specific (or General if no resume was supplied) question is generated.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["question", "category", "answerSuggestion"],
            properties: {
              question: { type: Type.STRING },
              category: {
                type: Type.STRING,
                enum: ["Technical", "Behavioral", "Resume-Specific", "General"],
              },
              answerSuggestion: { type: Type.STRING, description: "Detailed strategy or checklist to answer this question." },
            },
          },
        },
      },
    });

    const outputText = response.text || "[]";
    const questions = JSON.parse(outputText);

    const formattedQuestions = questions.map((q: any, i: number) => ({
      id: `q-${Math.random().toString(36).substring(2, 9)}-${i}`,
      question: q.question,
      category: q.category || "General",
      answerSuggestion: q.answerSuggestion,
      userAnswer: "",
      aiFeedback: "",
      score: 0
    }));

    const newSession = {
      id: "session-" + Math.random().toString(36).substring(2, 9),
      userId: user.id,
      role,
      company,
      jobDescription: jobDescription || "",
      questions: formattedQuestions,
      createdAt: new Date().toISOString()
    };

    db.interviewPrepSessions.push(newSession);
    saveDatabase();

    res.status(201).json(newSession);
  } catch (err) {
    console.error("AI Interview Prep generation failed:", err);
    res.status(500).json({ error: "Failed to generate interview questions. Try again or check API logs." });
  }
});

app.post("/api/interview/grade", async (req, res) => {
  const user = getAuthUser(req);
  const { sessionId, questionId, userAnswer } = req.body;

  if (!sessionId || !questionId || !userAnswer) {
    return res.status(400).json({ error: "Session ID, Question ID, and User Answer are required." });
  }

  const sessionIndex = db.interviewPrepSessions.findIndex((s) => s.id === sessionId && s.userId === user.id);
  if (sessionIndex === -1) {
    return res.status(404).json({ error: "Session not found." });
  }

  const session = db.interviewPrepSessions[sessionIndex];
  const questionIndex = session.questions.findIndex((q: any) => q.id === questionId);

  if (questionIndex === -1) {
    return res.status(404).json({ error: "Question not found." });
  }

  const questionObj = session.questions[questionIndex];

  if (!ai) {
    // Mock feedback
    const mockScore = userAnswer.length > 50 ? Math.floor(Math.random() * 20) + 75 : Math.floor(Math.random() * 30) + 40;
    const mockFeedback = "Good response! You addressed the central core of the topic. Consider adding more context around key operational tools or metrics to strengthen the answer.";

    questionObj.userAnswer = userAnswer;
    questionObj.aiFeedback = mockFeedback;
    questionObj.score = mockScore;

    db.interviewPrepSessions[sessionIndex] = session;
    saveDatabase();
    return res.json(questionObj);
  }

  try {
    const prompt = `
You are a highly professional software engineering interviewer. Grade the candidate's answer to the following question.

Question: "${questionObj.question}"
Category: "${questionObj.category}"
Suggested Checklist: "${questionObj.answerSuggestion}"

Candidate's Answer:
"${userAnswer}"

Grade the answer objectively. Provide:
1. score: A score out of 100 representing completeness, clarity, accuracy, and structure of the candidate's answer.
2. feedback: Tailored constructive feedback explaining what they did well, where they fell short, and how to improve.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["score", "feedback"],
          properties: {
            score: { type: Type.INTEGER, description: "Score out of 100 representing the answer's quality." },
            feedback: { type: Type.STRING, description: "Constructive, specific review and tips." },
          },
        },
      },
    });

    const outputText = response.text || "{}";
    const result = JSON.parse(outputText);

    questionObj.userAnswer = userAnswer;
    questionObj.aiFeedback = result.feedback || "Good response. Add specific frameworks or project experience to strengthen.";
    questionObj.score = result.score || 70;

    db.interviewPrepSessions[sessionIndex] = session;
    saveDatabase();

    res.json(questionObj);
  } catch (err) {
    console.error("AI grading failed:", err);
    res.status(500).json({ error: "Failed to score the answer. Please try again." });
  }
});

// ----------------------------------------------------
// ANALYTICS / STATS ENDPOINT
// ----------------------------------------------------
app.get("/api/analytics", (req, res) => {
  const user = getAuthUser(req);

  const userJobs = db.jobApplications.filter((j) => j.userId === user.id);
  const userMatches = db.atsMatches.filter((m) => m.userId === user.id);

  // Status breakdown
  const statusBreakdown = {
    Interested: 0,
    Applied: 0,
    Interviewing: 0,
    Offered: 0,
    Rejected: 0,
  };

  userJobs.forEach((job: any) => {
    if (job.status in statusBreakdown) {
      statusBreakdown[job.status as keyof typeof statusBreakdown]++;
    }
  });

  // Average ATS Score
  const avgAtsScore = userMatches.length > 0
    ? Math.round(userMatches.reduce((acc: number, curr: any) => acc + curr.matchScore, 0) / userMatches.length)
    : 84; // Default starting average

  // Interview Rate = Interviewing + Offered / Total Apps * 100
  const appliedOrLater = userJobs.filter((j: any) => j.status !== "Interested");
  const interviewedOrOffered = userJobs.filter((j: any) => j.status === "Interviewing" || j.status === "Offered");
  const interviewRate = appliedOrLater.length > 0
    ? Math.round((interviewedOrOffered.length / appliedOrLater.length) * 100)
    : 50; // default starting rate

  // Upcoming deadlines
  const upcomingDeadlinesCount = userJobs.filter((j: any) => j.deadline && new Date(j.deadline) > new Date()).length;

  // Recent Activity Feed (constructed on the fly from database changes)
  const activities: any[] = [];

  // Resume creation activity
  db.resumes.filter((r) => r.userId === user.id).forEach((resume: any) => {
    activities.push({
      id: "act-res-" + resume.id,
      type: "resume_create",
      title: "Resume updated",
      description: `Tailored and saved "${resume.title}".`,
      timestamp: resume.updatedAt || new Date().toISOString(),
    });
  });

  // Job addition activity
  userJobs.forEach((job: any) => {
    activities.push({
      id: "act-job-" + job.id,
      type: "job_add",
      title: "Job Tracked",
      description: `Added "${job.position}" position at ${job.company}.`,
      timestamp: job.updatedAt || new Date().toISOString(),
    });
    
    // Add status changes from job history if any
    if (job.history && job.history.length > 1) {
      job.history.slice(1).forEach((hist: any, idx: number) => {
        activities.push({
          id: `act-job-hist-${job.id}-${idx}`,
          type: "status_change",
          title: "Application Status Shift",
          description: `"${job.company}" status updated to ${hist.status}.`,
          timestamp: hist.date + "T12:00:00Z",
        });
      });
    }
  });

  // ATS matches
  userMatches.forEach((match: any) => {
    activities.push({
      id: "act-match-" + match.id,
      type: "ats_match",
      title: "ATS Resume Scan",
      description: `Scored ${match.matchScore}% against ${match.jobTitle} position at ${match.company}.`,
      timestamp: match.createdAt || new Date().toISOString(),
    });
  });

  // Interview prep sessions
  db.interviewPrepSessions.filter((s) => s.userId === user.id).forEach((session: any) => {
    activities.push({
      id: "act-session-" + session.id,
      type: "interview_prep",
      title: "Interview Practice Generated",
      description: `Prepped ${session.questions.length} questions for ${session.role} at ${session.company}.`,
      timestamp: session.createdAt || new Date().toISOString(),
    });
  });

  // Sort activities by timestamp descending
  const sortedActivities = activities
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  // ATS Score History (mock dates over last 5 updates)
  const atsHistory = userMatches.map((m: any, idx: number) => ({
    date: new Date(m.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    score: m.matchScore,
  })).reverse();

  if (atsHistory.length === 0) {
    atsHistory.push(
      { date: "Jun 20", score: 72 },
      { date: "Jun 25", score: 78 },
      { date: "Jul 01", score: 84 }
    );
  }

  res.json({
    totalJobs: userJobs.length,
    interviewRate,
    averageAtsScore: avgAtsScore,
    upcomingDeadlinesCount,
    statusBreakdown,
    atsHistory,
    recentActivity: sortedActivities,
  });
});

// ----------------------------------------------------
// VITE OR STATIC FILE SERVING MIDDLEWARE
// ----------------------------------------------------
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode (attaching Vite)...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode (serving static files)...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Career OS backend server is up and listening on port ${PORT}`);
  });
};

startServer();
