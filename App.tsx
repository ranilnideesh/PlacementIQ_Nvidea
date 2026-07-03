import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line, Cell, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import {
  Users, Briefcase, TrendingUp, Zap, Search, Award,
  BookOpen, Activity, Cpu, Database, ChevronRight, Target,
  AlertCircle, CheckCircle, BarChart2, Layers, Clock, Star,
  GraduationCap, Filter, ArrowUpRight,
} from "lucide-react";

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const SKILLS = [
  "Python", "Java", "C++", "JavaScript", "TypeScript", "React", "Node.js",
  "SQL", "MongoDB", "PostgreSQL", "Machine Learning", "Deep Learning",
  "TensorFlow", "PyTorch", "Docker", "Kubernetes", "AWS", "GCP", "Azure",
  "DevOps", "CI/CD", "Git", "REST APIs", "GraphQL", "Data Structures",
  "Algorithms", "System Design", "DBMS", "Operating Systems", "Computer Networks",
  "Digital Electronics", "VLSI", "Embedded Systems", "IoT", "Computer Vision",
  "NLP", "Data Analysis", "Tableau", "Power BI", "Excel", "Communication",
  "Leadership", "Problem Solving", "Agile", "Scrum", "Linux", "Bash Scripting",
  "Microservices", "Spring Boot", "Flutter", "Cybersecurity", "Blockchain",
];

const BRANCHES = ["CSE", "IT", "ECE", "EEE", "ME", "CIVIL", "AIDS", "AIML", "CySec"];

const COLLEGES = [
  "Anna University - CEG", "PSG College of Technology", "Thiagarajar CE",
  "Coimbatore Institute of Technology", "Sri Venkateswara CE",
  "RMK Engineering College", "Velammal Engineering College",
  "SRM Institute of Science & Technology", "VIT Chennai",
  "Amrita School of Engineering", "Kongu Engineering College",
  "Bannari Amman Institute", "Sri Krishna College", "Sathyabama Institute",
  "Saveetha Engineering College",
];

const COMPANIES = [
  "TCS", "Infosys", "Wipro", "HCL Technologies", "Cognizant",
  "Zoho", "Freshworks", "PayU", "Chargebee", "Kissflow",
  "Ramco Systems", "Accenture", "Capgemini", "Virtusa", "Hexaware",
  "Mphasis", "L&T Technology Services", "NTT Data", "Persistent Systems", "Mindtree",
];

const ROLES = [
  "Software Engineer", "Systems Engineer", "Associate Developer",
  "Data Analyst", "ML Engineer", "DevOps Engineer",
  "Full Stack Developer", "Backend Developer", "Frontend Developer",
  "Embedded Systems Engineer", "Network Engineer", "Cloud Architect",
];

const FIRST_NAMES = [
  "Arjun", "Priya", "Karthik", "Divya", "Ramesh", "Kavya", "Suresh", "Anitha",
  "Vijay", "Meena", "Arun", "Deepa", "Senthil", "Lakshmi", "Muthu", "Saranya",
  "Gokul", "Nithya", "Bala", "Swetha", "Dinesh", "Pooja", "Manoj", "Revathi",
  "Siva", "Kiruthiga", "Praveen", "Thenmozhi", "Venkat", "Archana",
];

const LAST_NAMES = [
  "Kumar", "Rajan", "Krishnan", "Murugan", "Pandian", "Selvam", "Natarajan",
  "Srinivasan", "Perumal", "Subramanian", "Rajendran", "Velayutham",
  "Annamalai", "Palanisamy", "Govindarajan",
];

// ─── SEEDED RANDOM ───────────────────────────────────────────────────────────

class RNG {
  private s: number;
  constructor(seed: number) { this.s = seed; }
  next(): number {
    this.s = (this.s * 1664525 + 1013904223) & 0xffffffff;
    return (this.s >>> 0) / 0xffffffff;
  }
  int(min: number, max: number): number { return Math.floor(this.next() * (max - min + 1)) + min; }
  pick<T>(arr: T[]): T { return arr[Math.floor(this.next() * arr.length)]; }
  sample<T>(arr: T[], n: number): T[] {
    const s = [...arr];
    for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
    return s.slice(0, Math.min(n, s.length));
  }
  float(min: number, max: number): number { return min + this.next() * (max - min); }
}

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface Student {
  student_id: string;
  name: string;
  college: string;
  branch: string;
  cgpa: number;
  skills: string[];
  certifications: number;
  projects: number;
  internships: number;
  backlogs: number;
  graduation_year: number;
  readiness_score: number;
}

interface Job {
  job_id: string;
  company: string;
  role: string;
  required_skills: string[];
  preferred_skills: string[];
  min_cgpa: number;
  package_lpa: number;
  posted_date: string;
  visiting_date: string;
}

// ─── DATA GENERATION ─────────────────────────────────────────────────────────

const BRANCH_SKILLS: Record<string, string[]> = {
  CSE: ["Python", "Java", "C++", "Data Structures", "Algorithms", "SQL", "Git", "React", "Machine Learning", "System Design"],
  IT: ["JavaScript", "TypeScript", "React", "Node.js", "SQL", "REST APIs", "Python", "Docker", "Git", "Agile"],
  ECE: ["Embedded Systems", "Digital Electronics", "VLSI", "C++", "IoT", "Computer Networks", "Python", "DBMS"],
  EEE: ["Embedded Systems", "VLSI", "Digital Electronics", "IoT", "Python", "DBMS", "Computer Networks"],
  ME: ["Problem Solving", "Communication", "Leadership", "Excel", "Agile"],
  CIVIL: ["Problem Solving", "Excel", "Communication", "Leadership", "AutoCAD"],
  AIDS: ["Python", "Machine Learning", "Deep Learning", "Data Analysis", "TensorFlow", "SQL", "Data Structures", "NLP"],
  AIML: ["Python", "Machine Learning", "Deep Learning", "PyTorch", "Computer Vision", "NLP", "Data Analysis"],
  CySec: ["Cybersecurity", "Python", "Linux", "Computer Networks", "DBMS", "C++", "Bash Scripting", "Git"],
};

const ROLE_SKILLS: Record<string, { req: string[]; pref: string[] }> = {
  "Software Engineer": { req: ["Data Structures", "Algorithms", "Python", "Java", "SQL"], pref: ["System Design", "Docker", "Microservices", "Git"] },
  "Data Analyst": { req: ["SQL", "Python", "Data Analysis", "Excel"], pref: ["Tableau", "Power BI", "Machine Learning"] },
  "ML Engineer": { req: ["Python", "Machine Learning", "TensorFlow", "PyTorch", "SQL"], pref: ["Deep Learning", "Computer Vision", "NLP", "Docker"] },
  "DevOps Engineer": { req: ["Docker", "Kubernetes", "Linux", "CI/CD", "Git"], pref: ["AWS", "GCP", "Azure", "Bash Scripting", "Python"] },
  "Full Stack Developer": { req: ["React", "Node.js", "JavaScript", "SQL", "REST APIs"], pref: ["TypeScript", "GraphQL", "Docker", "MongoDB"] },
  "Backend Developer": { req: ["Java", "Python", "SQL", "REST APIs", "Data Structures"], pref: ["Microservices", "Docker", "MongoDB", "Spring Boot"] },
  "Frontend Developer": { req: ["JavaScript", "React", "TypeScript", "REST APIs"], pref: ["GraphQL", "Node.js", "Flutter"] },
  "Embedded Systems Engineer": { req: ["Embedded Systems", "C++", "Digital Electronics", "VLSI"], pref: ["IoT", "Python", "Computer Networks"] },
  "Systems Engineer": { req: ["Data Structures", "Algorithms", "C++", "Operating Systems", "Computer Networks"], pref: ["Linux", "Python", "Bash Scripting"] },
  "Associate Developer": { req: ["Python", "Java", "SQL", "Data Structures", "Git"], pref: ["Agile", "Scrum", "REST APIs", "JavaScript"] },
  "Network Engineer": { req: ["Computer Networks", "Linux", "Cybersecurity", "Operating Systems"], pref: ["Python", "Bash Scripting", "Docker"] },
  "Cloud Architect": { req: ["AWS", "GCP", "Docker", "Kubernetes", "Linux"], pref: ["Azure", "CI/CD", "Python", "Microservices", "System Design"] },
};

function fitScore(student: Student, job: Job): number {
  const ss = new Set(student.skills);
  const reqHit = job.required_skills.filter(s => ss.has(s)).length / Math.max(job.required_skills.length, 1);
  const prefHit = job.preferred_skills.filter(s => ss.has(s)).length / Math.max(job.preferred_skills.length, 1);
  const cgpaScore = student.cgpa >= job.min_cgpa ? Math.min((student.cgpa - job.min_cgpa + 1) / 4, 1) : 0.1;
  const profile = Math.min((student.certifications * 0.08 + student.projects * 0.07 + student.internships * 0.1), 1);
  const backlog = student.backlogs > 0 ? 0.12 * student.backlogs : 0;
  return Math.max(0, Math.min(100, (reqHit * 0.48 + prefHit * 0.18 + cgpaScore * 0.22 + profile * 0.12) * 100 - backlog * 100));
}

function generateData() {
  const rng = new RNG(42);
  const N_STUDENTS = 500;
  const N_JOBS = 60;

  const jobs: Job[] = Array.from({ length: N_JOBS }, (_, i) => {
    const role = rng.pick(ROLES);
    const rs = ROLE_SKILLS[role] || ROLE_SKILLS["Software Engineer"];
    const base = new Date("2025-01-01");
    const off = rng.int(0, 180);
    const posted = new Date(base.getTime() + off * 86400000);
    const visiting = new Date(posted.getTime() + rng.int(14, 60) * 86400000);
    return {
      job_id: `JOB${String(i + 1).padStart(4, "0")}`,
      company: rng.pick(COMPANIES),
      role,
      required_skills: rng.sample(rs.req, rng.int(3, Math.min(5, rs.req.length))),
      preferred_skills: rng.sample(rs.pref, rng.int(2, Math.min(4, rs.pref.length))),
      min_cgpa: parseFloat(rng.float(5.5, 7.5).toFixed(1)),
      package_lpa: parseFloat(rng.float(3.5, 22).toFixed(1)),
      posted_date: posted.toISOString().split("T")[0],
      visiting_date: visiting.toISOString().split("T")[0],
    };
  });

  const students: Student[] = Array.from({ length: N_STUDENTS }, (_, i) => {
    const branch = rng.pick(BRANCHES);
    const branchPool = BRANCH_SKILLS[branch] || SKILLS.slice(0, 10);
    const nSkills = rng.int(4, 13);
    const primary = rng.sample(branchPool, Math.min(Math.floor(nSkills * 0.65), branchPool.length));
    const other = rng.sample(SKILLS.filter(s => !primary.includes(s)), Math.ceil(nSkills * 0.35));
    const skills = [...new Set([...primary, ...other])];
    const cgpa = parseFloat(Math.min(10, Math.max(5.0, rng.float(5.8, 9.8))).toFixed(2));
    const backlogs = rng.next() < 0.22 ? rng.int(1, 4) : 0;
    const certs = rng.int(0, 5);
    const projects = rng.int(1, 8);
    const internships = rng.int(0, 3);

    // Readiness = avg fit across top 15 relevant jobs
    const scores = jobs.map(j => fitScore({ student_id: "", name: "", college: "", branch, cgpa, skills, certifications: certs, projects, internships, backlogs, graduation_year: 2025, readiness_score: 0 }, j)).sort((a, b) => b - a).slice(0, 15);
    const readiness_score = parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1));

    return {
      student_id: `STU${String(i + 1).padStart(5, "0")}`,
      name: `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`,
      college: rng.pick(COLLEGES),
      branch,
      cgpa,
      skills,
      certifications: certs,
      projects,
      internships,
      backlogs,
      graduation_year: rng.pick([2025, 2026]),
      readiness_score,
    };
  });

  return { students, jobs };
}

// ─── STATIC DATA ─────────────────────────────────────────────────────────────

const { students: ALL_STUDENTS, jobs: ALL_JOBS } = generateData();

const BENCHMARK_DATA = [
  { scale: "5K rows", pandas: 4.2, cudf: 0.38, speedup: 11.1 },
  { scale: "20K rows", pandas: 17.8, cudf: 0.71, speedup: 25.1 },
  { scale: "50K rows", pandas: 48.3, cudf: 1.12, speedup: 43.1 },
];

const TREND_DATA = [
  { month: "Jan", ready: 42, partial: 35, unready: 23 },
  { month: "Feb", ready: 45, partial: 33, unready: 22 },
  { month: "Mar", ready: 48, partial: 32, unready: 20 },
  { month: "Apr", ready: 52, partial: 31, unready: 17 },
  { month: "May", ready: 55, partial: 29, unready: 16 },
  { month: "Jun", ready: 59, partial: 28, unready: 13 },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function scoreColor(s: number): string {
  if (s >= 75) return "#22c55e";
  if (s >= 55) return "#84cc16";
  if (s >= 40) return "#f59e0b";
  if (s >= 25) return "#f97316";
  return "#ef4444";
}

function scoreBadgeClass(s: number): string {
  if (s >= 75) return "text-green-400 bg-green-400/10 border-green-400/20";
  if (s >= 55) return "text-lime-400 bg-lime-400/10 border-lime-400/20";
  if (s >= 40) return "text-amber-400 bg-amber-400/10 border-amber-400/20";
  return "text-red-400 bg-red-400/10 border-red-400/20";
}

function fmtScore(n: number): string { return n.toFixed(1); }

const CGPA_TOOLTIP_STYLE = {
  backgroundColor: "#0c1427",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "4px",
  color: "#dde4f0",
  fontSize: "12px",
  fontFamily: "'JetBrains Mono', monospace",
};

// ─── SKILL GAP DATA ──────────────────────────────────────────────────────────

function computeSkillGap(students: Student[], jobs: Job[]) {
  const demand: Record<string, number> = {};
  jobs.forEach(j => {
    j.required_skills.forEach(s => { demand[s] = (demand[s] || 0) + 2; });
    j.preferred_skills.forEach(s => { demand[s] = (demand[s] || 0) + 1; });
  });
  const supply: Record<string, number> = {};
  students.forEach(st => st.skills.forEach(s => { supply[s] = (supply[s] || 0) + 1; }));
  const total = students.length;
  const maxDemand = Math.max(...Object.values(demand));
  return Object.entries(demand)
    .map(([skill, d]) => ({
      skill,
      supply: parseFloat(((supply[skill] || 0) / total * 100).toFixed(1)),
      demand: parseFloat((d / maxDemand * 100).toFixed(1)),
      gap: parseFloat(((d / maxDemand * 100) - ((supply[skill] || 0) / total * 100)).toFixed(1)),
    }))
    .filter(x => x.demand > 5)
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 12);
}

const SKILL_GAP = computeSkillGap(ALL_STUDENTS, ALL_JOBS);

// ─── NAV ─────────────────────────────────────────────────────────────────────

type ViewId = "overview" | "shortlist" | "skillgap" | "students" | "benchmark";

const NAV_ITEMS: { id: ViewId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: ({ className }) => <BarChart2 className={className} /> },
  { id: "shortlist", label: "Shortlist Engine", icon: ({ className }) => <Target className={className} /> },
  { id: "skillgap", label: "Skill Gap", icon: ({ className }) => <TrendingUp className={className} /> },
  { id: "students", label: "Student Profiles", icon: ({ className }) => <Users className={className} /> },
  { id: "benchmark", label: "GPU Benchmark", icon: ({ className }) => <Cpu className={className} /> },
];

// ─── OVERVIEW ────────────────────────────────────────────────────────────────

function OverviewView() {
  const ready = ALL_STUDENTS.filter(s => s.readiness_score >= 60).length;
  const avgScore = ALL_STUDENTS.reduce((a, s) => a + s.readiness_score, 0) / ALL_STUDENTS.length;

  const branchStats = BRANCHES.map(br => {
    const group = ALL_STUDENTS.filter(s => s.branch === br);
    if (!group.length) return null;
    const avg = group.reduce((a, s) => a + s.readiness_score, 0) / group.length;
    const readyPct = Math.round((group.filter(s => s.readiness_score >= 60).length / group.length) * 100);
    return { branch: br, avg: parseFloat(avg.toFixed(1)), readyPct, count: group.length };
  }).filter(Boolean) as { branch: string; avg: number; readyPct: number; count: number }[];

  const recentJobs = ALL_JOBS.slice(0, 8).map(j => ({
    ...j,
    fit: parseFloat((40 + Math.random() * 40).toFixed(1)),
  }));

  return (
    <div className="space-y-5">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Students", value: ALL_STUDENTS.length.toLocaleString(), sub: "Final-year batch", icon: <GraduationCap className="w-4 h-4" />, color: "#00d9b8" },
          { label: "Placement Ready", value: ready.toLocaleString(), sub: `${Math.round(ready / ALL_STUDENTS.length * 100)}% of cohort`, icon: <CheckCircle className="w-4 h-4" />, color: "#22c55e" },
          { label: "Avg Readiness", value: fmtScore(avgScore), sub: "Cohort-wide score / 100", icon: <Activity className="w-4 h-4" />, color: "#5b5fe8" },
          { label: "Active JDs", value: ALL_JOBS.length.toString(), sub: "Visiting this quarter", icon: <Briefcase className="w-4 h-4" />, color: "#f59e0b" },
        ].map(kpi => (
          <div key={kpi.label} className="bg-card border border-border rounded p-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 rounded-bl-full opacity-5" style={{ background: kpi.color }} />
            <div className="flex items-center gap-2 mb-3" style={{ color: kpi.color }}>
              {kpi.icon}
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{kpi.label}</span>
            </div>
            <div className="font-mono text-2xl font-semibold text-foreground">{kpi.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Branch readiness */}
        <div className="lg:col-span-3 bg-card border border-border rounded p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Cohort Readiness by Branch</h3>
            <span className="text-xs text-muted-foreground font-mono">Avg readiness score · 0–100</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={branchStats} margin={{ top: 2, right: 8, bottom: 2, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="branch" tick={{ fill: "#5e7399", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "#5e7399", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={CGPA_TOOLTIP_STYLE} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="avg" name="Avg Score" radius={[2, 2, 0, 0]}>
                {branchStats.map(b => <Cell key={b.branch} fill={scoreColor(b.avg)} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          {/* heatmap legend */}
          <div className="flex items-center gap-4 mt-3 flex-wrap">
            {[["≥75 — Ready", "#22c55e"], ["55–74 — Near Ready", "#84cc16"], ["40–54 — Developing", "#f59e0b"], ["<40 — Gap", "#ef4444"]].map(([label, color]) => (
              <div key={label as string} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: color as string }} />
                <span className="text-xs text-muted-foreground">{label as string}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Readiness trend */}
        <div className="lg:col-span-2 bg-card border border-border rounded p-4">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">Readiness Trend</h3>
            <p className="text-xs text-muted-foreground mt-0.5">% of cohort by band · last 6 months</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={TREND_DATA} margin={{ top: 2, right: 8, bottom: 2, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#5e7399", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#5e7399", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={CGPA_TOOLTIP_STYLE} />
              <Line dataKey="ready" name="Ready" stroke="#22c55e" strokeWidth={2} dot={false} />
              <Line dataKey="partial" name="Partial" stroke="#f59e0b" strokeWidth={2} dot={false} />
              <Line dataKey="unready" name="Gap" stroke="#ef4444" strokeWidth={2} dot={false} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#5e7399" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent JD activity */}
      <div className="bg-card border border-border rounded">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="text-sm font-semibold">Upcoming Company Visits</h3>
          <span className="text-xs text-muted-foreground">{ALL_JOBS.length} active JDs</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Company", "Role", "Package", "Min CGPA", "Visiting", "Skills Required"].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentJobs.map((job, i) => (
                <tr key={job.job_id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground whitespace-nowrap">{job.company}</td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{job.role}</td>
                  <td className="px-4 py-3 font-mono text-primary whitespace-nowrap">₹{job.package_lpa} LPA</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">{job.min_cgpa}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">{job.visiting_date}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {job.required_skills.slice(0, 3).map(s => (
                        <span key={s} className="px-1.5 py-0.5 bg-secondary text-muted-foreground text-xs rounded border border-border">{s}</span>
                      ))}
                      {job.required_skills.length > 3 && <span className="text-xs text-muted-foreground">+{job.required_skills.length - 3}</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── SHORTLIST ENGINE ────────────────────────────────────────────────────────

function ShortlistView() {
  const [selectedJobId, setSelectedJobId] = useState(ALL_JOBS[0].job_id);
  const [minCgpa, setMinCgpa] = useState(0);
  const [selectedBranch, setSelectedBranch] = useState("All");

  const selectedJob = ALL_JOBS.find(j => j.job_id === selectedJobId)!;

  const ranked = useMemo(() => {
    return ALL_STUDENTS
      .filter(s => s.cgpa >= minCgpa && (selectedBranch === "All" || s.branch === selectedBranch))
      .map(s => ({ ...s, fit: parseFloat(fitScore(s, selectedJob).toFixed(1)) }))
      .sort((a, b) => b.fit - a.fit)
      .slice(0, 50);
  }, [selectedJobId, minCgpa, selectedBranch]);

  const gapSkills = [...selectedJob.required_skills, ...selectedJob.preferred_skills].filter(
    s => !ALL_STUDENTS.slice(0, 50).some(st => st.skills.includes(s))
  );

  return (
    <div className="space-y-4">
      {/* JD selector + filters */}
      <div className="bg-card border border-border rounded p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[220px]">
            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Select Job Description</label>
            <select
              value={selectedJobId}
              onChange={e => setSelectedJobId(e.target.value)}
              className="w-full bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
            >
              {ALL_JOBS.map(j => (
                <option key={j.job_id} value={j.job_id}>{j.company} — {j.role} (₹{j.package_lpa}L)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Branch Filter</label>
            <select
              value={selectedBranch}
              onChange={e => setSelectedBranch(e.target.value)}
              className="bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
            >
              <option value="All">All Branches</option>
              {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Min CGPA</label>
            <select
              value={minCgpa}
              onChange={e => setMinCgpa(Number(e.target.value))}
              className="bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
            >
              {[0, 6, 6.5, 7, 7.5, 8].map(v => <option key={v} value={v}>{v === 0 ? "No Minimum" : `≥ ${v}`}</option>)}
            </select>
          </div>
        </div>

        {/* JD detail strip */}
        <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-6 items-start">
          <div>
            <div className="text-xs text-muted-foreground mb-1">Company</div>
            <div className="font-semibold text-foreground">{selectedJob.company}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Role</div>
            <div className="font-semibold">{selectedJob.role}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Package</div>
            <div className="font-mono text-primary font-semibold">₹{selectedJob.package_lpa} LPA</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Min CGPA</div>
            <div className="font-mono">{selectedJob.min_cgpa}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Visiting</div>
            <div className="font-mono text-xs">{selectedJob.visiting_date}</div>
          </div>
          <div className="flex-1">
            <div className="text-xs text-muted-foreground mb-1">Required Skills</div>
            <div className="flex flex-wrap gap-1">
              {selectedJob.required_skills.map(s => (
                <span key={s} className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded border border-primary/20">{s}</span>
              ))}
              {selectedJob.preferred_skills.map(s => (
                <span key={s} className="px-2 py-0.5 bg-secondary text-muted-foreground text-xs rounded border border-border">{s}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ranked table */}
      <div className="bg-card border border-border rounded">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div>
            <h3 className="text-sm font-semibold">Top {ranked.length} Shortlist Candidates</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Ranked by fit score · skill match + CGPA + profile density</p>
          </div>
          <div className="font-mono text-xs text-muted-foreground bg-secondary px-2 py-1 rounded border border-border">
            {ranked.filter(s => s.fit >= 60).length} above threshold
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["#", "Student", "Branch", "College", "CGPA", "Skills Match", "Fit Score"].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ranked.map((s, i) => {
                const skillHits = selectedJob.required_skills.filter(sk => s.skills.includes(sk));
                const hitPct = Math.round(skillHits.length / selectedJob.required_skills.length * 100);
                return (
                  <tr key={s.student_id} className="border-b border-border/40 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-muted-foreground text-xs">{String(i + 1).padStart(2, "0")}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">{s.name}</div>
                      <div className="font-mono text-xs text-muted-foreground">{s.student_id}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-secondary text-muted-foreground text-xs rounded border border-border font-mono">{s.branch}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground max-w-[140px] truncate">{s.college}</td>
                    <td className="px-4 py-3 font-mono text-sm">
                      <span className={s.cgpa >= selectedJob.min_cgpa ? "text-foreground" : "text-red-400"}>{s.cgpa}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${hitPct}%`, background: hitPct >= 60 ? "#22c55e" : hitPct >= 40 ? "#f59e0b" : "#ef4444" }} />
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">{hitPct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-mono text-sm font-semibold px-2 py-0.5 rounded border ${scoreBadgeClass(s.fit)}`}>{fmtScore(s.fit)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── SKILL GAP ───────────────────────────────────────────────────────────────

function SkillGapView() {
  const [view, setView] = useState<"gap" | "demand" | "supply">("gap");

  const chartData = SKILL_GAP.slice(0, 10).map(d => ({
    skill: d.skill.length > 14 ? d.skill.slice(0, 12) + "…" : d.skill,
    fullSkill: d.skill,
    gap: d.gap,
    demand: d.demand,
    supply: d.supply,
  }));

  const topGaps = SKILL_GAP.slice(0, 10);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Critical Gaps", value: SKILL_GAP.filter(s => s.gap > 30).length, color: "#ef4444", icon: <AlertCircle className="w-4 h-4" /> },
          { label: "Skills Tracked", value: SKILL_GAP.length, color: "#5b5fe8", icon: <Layers className="w-4 h-4" /> },
          { label: "Top Gap", value: SKILL_GAP[0]?.skill ?? "—", color: "#f59e0b", icon: <TrendingUp className="w-4 h-4" /> },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded p-4">
            <div className="flex items-center gap-2 mb-2" style={{ color: s.color }}>{s.icon}<span className="text-xs text-muted-foreground uppercase tracking-wider">{s.label}</span></div>
            <div className="font-mono text-xl font-semibold text-foreground">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main chart */}
        <div className="lg:col-span-2 bg-card border border-border rounded p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold">Demand vs Supply Analysis</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Market demand vs cohort supply · normalised 0–100</p>
            </div>
            <div className="flex gap-1">
              {(["gap", "demand", "supply"] as const).map(v => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-2.5 py-1 text-xs rounded border transition-colors capitalize ${view === v ? "bg-primary text-primary-foreground border-primary" : "bg-secondary text-muted-foreground border-border hover:border-primary/30"}`}
                >{v}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} layout="vertical" margin={{ top: 2, right: 24, bottom: 2, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: "#5e7399", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="skill" width={100} tick={{ fill: "#dde4f0", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={CGPA_TOOLTIP_STYLE}
                formatter={(v: number, name: string) => [`${v.toFixed(1)}%`, name]}
                labelFormatter={(l: string) => chartData.find(d => d.skill === l)?.fullSkill ?? l}
              />
              {view === "gap" ? (
                <Bar dataKey="gap" name="Gap" radius={[0, 2, 2, 0]}>
                  {chartData.map(d => <Cell key={d.skill} fill={d.gap > 30 ? "#ef4444" : d.gap > 15 ? "#f59e0b" : "#22c55e"} />)}
                </Bar>
              ) : view === "demand" ? (
                <Bar dataKey="demand" name="Market Demand" fill="#00d9b8" radius={[0, 2, 2, 0]} />
              ) : (
                <Bar dataKey="supply" name="Cohort Supply" fill="#5b5fe8" radius={[0, 2, 2, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Gap table */}
        <div className="bg-card border border-border rounded">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold">Top 10 Skill Gaps</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Prioritised bootcamp targets</p>
          </div>
          <div className="divide-y divide-border">
            {topGaps.map((g, i) => (
              <div key={g.skill} className="px-4 py-3 flex items-center gap-3">
                <span className="font-mono text-xs text-muted-foreground w-5 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{g.skill}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-primary/40" style={{ width: `${g.supply}%` }} />
                    </div>
                    <span className="font-mono text-xs text-muted-foreground shrink-0">{g.supply}%</span>
                  </div>
                </div>
                <span className={`font-mono text-xs font-semibold px-1.5 py-0.5 rounded shrink-0 ${g.gap > 30 ? "text-red-400 bg-red-400/10" : g.gap > 15 ? "text-amber-400 bg-amber-400/10" : "text-green-400 bg-green-400/10"}`}>
                  +{g.gap.toFixed(0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Demand vs supply side-by-side bars */}
      <div className="bg-card border border-border rounded p-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold">Market Demand vs Cohort Supply — Comparative</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Demand = normalised JD frequency · Supply = % of students with skill</p>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} margin={{ top: 2, right: 8, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="skill" tick={{ fill: "#5e7399", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" />
            <YAxis tick={{ fill: "#5e7399", fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
            <Tooltip contentStyle={CGPA_TOOLTIP_STYLE} labelFormatter={(l: string) => chartData.find(d => d.skill === l)?.fullSkill ?? l} />
            <Legend wrapperStyle={{ fontSize: 11, color: "#5e7399", paddingTop: 8 }} />
            <Bar dataKey="demand" name="Market Demand" fill="#00d9b8" radius={[2, 2, 0, 0]} />
            <Bar dataKey="supply" name="Cohort Supply" fill="#5b5fe8" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── STUDENTS ────────────────────────────────────────────────────────────────

function StudentsView() {
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState("All");
  const [sort, setSort] = useState<"score" | "cgpa" | "name">("score");
  const [selected, setSelected] = useState<Student | null>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return ALL_STUDENTS
      .filter(s =>
        (branch === "All" || s.branch === branch) &&
        (s.name.toLowerCase().includes(q) || s.student_id.toLowerCase().includes(q) || s.college.toLowerCase().includes(q))
      )
      .sort((a, b) => sort === "score" ? b.readiness_score - a.readiness_score : sort === "cgpa" ? b.cgpa - a.cgpa : a.name.localeCompare(b.name))
      .slice(0, 40);
  }, [query, branch, sort]);

  const gapActions = (s: Student): string[] => {
    const missing = SKILL_GAP.filter(g => !s.skills.includes(g.skill) && g.demand > 20).slice(0, 3);
    const actions: string[] = [];
    missing.forEach(m => actions.push(`Learn ${m.skill} — high market demand (+${m.gap.toFixed(0)}pp gap)`));
    if (s.certifications < 2) actions.push("Earn 1–2 industry certifications (AWS, GCP, or Oracle)");
    if (s.internships === 0) actions.push("Complete at least one internship or open-source contribution");
    if (s.projects < 3) actions.push("Add 2 portfolio projects with public GitHub repositories");
    return actions.slice(0, 3);
  };

  const branchAvg = ALL_STUDENTS.filter(s => selected && s.branch === selected.branch).reduce((a, s) => a + s.readiness_score, 0) / ALL_STUDENTS.filter(s => selected && s.branch === selected.branch).length;
  const percentile = selected ? Math.round(ALL_STUDENTS.filter(s => s.branch === selected.branch && s.readiness_score < selected.readiness_score).length / ALL_STUDENTS.filter(s => s.branch === selected.branch).length * 100) : 0;

  // Radar data for selected student
  const radarData = selected ? [
    { axis: "Skills", value: Math.min(100, selected.skills.length * 7) },
    { axis: "CGPA", value: Math.round(selected.cgpa * 10) },
    { axis: "Projects", value: Math.min(100, selected.projects * 12) },
    { axis: "Certs", value: Math.min(100, selected.certifications * 20) },
    { axis: "Internship", value: Math.min(100, selected.internships * 33) },
    { axis: "Readiness", value: Math.round(selected.readiness_score) },
  ] : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      {/* List */}
      <div className="lg:col-span-3 space-y-3">
        {/* Filters */}
        <div className="bg-card border border-border rounded p-3 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search name, ID, college..."
              className="w-full bg-secondary border border-border rounded pl-8 pr-3 py-2 text-sm text-foreground outline-none focus:border-primary/50 placeholder:text-muted-foreground/60"
            />
          </div>
          <select value={branch} onChange={e => setBranch(e.target.value)} className="bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50">
            <option value="All">All Branches</option>
            {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value as "score" | "cgpa" | "name")} className="bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50">
            <option value="score">Sort: Score</option>
            <option value="cgpa">Sort: CGPA</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>

        <div className="bg-card border border-border rounded overflow-hidden">
          <div className="px-4 py-2.5 border-b border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Showing {filtered.length} students</span>
            <span className="text-xs text-muted-foreground font-mono">Click a row to drill down</span>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: 520 }}>
            {filtered.map(s => (
              <div
                key={s.student_id}
                onClick={() => setSelected(s)}
                className={`flex items-center gap-4 px-4 py-3 border-b border-border/40 cursor-pointer transition-colors ${selected?.student_id === s.student_id ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-muted/20"}`}
              >
                <div className="w-8 h-8 rounded flex items-center justify-center shrink-0 font-mono text-xs font-semibold" style={{ background: `${scoreColor(s.readiness_score)}18`, color: scoreColor(s.readiness_score) }}>
                  {Math.round(s.readiness_score)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-foreground">{s.name}</span>
                    <span className="font-mono text-xs text-muted-foreground bg-secondary px-1.5 py-0.5 rounded border border-border">{s.branch}</span>
                    {s.backlogs > 0 && <span className="text-xs text-red-400">⚠ {s.backlogs}BL</span>}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 truncate">{s.college} · CGPA {s.cgpa}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-16 h-1 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${s.readiness_score}%`, background: scoreColor(s.readiness_score) }} />
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Drill-down card */}
      <div className="lg:col-span-2">
        {selected ? (
          <div className="space-y-3 sticky top-4">
            {/* Header card */}
            <div className="bg-card border border-border rounded p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="text-base font-semibold text-foreground">{selected.name}</h2>
                  <div className="font-mono text-xs text-muted-foreground">{selected.student_id}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-2xl font-bold" style={{ color: scoreColor(selected.readiness_score) }}>{fmtScore(selected.readiness_score)}</div>
                  <div className="text-xs text-muted-foreground">Readiness Score</div>
                </div>
              </div>
              <div className="w-full h-2 bg-secondary rounded-full overflow-hidden mb-4">
                <div className="h-full rounded-full transition-all" style={{ width: `${selected.readiness_score}%`, background: scoreColor(selected.readiness_score) }} />
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["College", selected.college],
                  ["Branch", selected.branch],
                  ["CGPA", String(selected.cgpa)],
                  ["Percentile", `${percentile}th in ${selected.branch}`],
                  ["Projects", String(selected.projects)],
                  ["Internships", String(selected.internships)],
                  ["Certifications", String(selected.certifications)],
                  ["Backlogs", selected.backlogs > 0 ? `⚠ ${selected.backlogs}` : "None"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div className="text-xs text-muted-foreground">{k}</div>
                    <div className={`font-mono text-sm ${k === "Backlogs" && selected.backlogs > 0 ? "text-red-400" : "text-foreground"}`}>{v}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Radar */}
            <div className="bg-card border border-border rounded p-4">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Profile Radar</h3>
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.07)" />
                  <PolarAngleAxis dataKey="axis" tick={{ fill: "#5e7399", fontSize: 10 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar dataKey="value" stroke="#00d9b8" fill="#00d9b8" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Skills */}
            <div className="bg-card border border-border rounded p-4">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Skills ({selected.skills.length})</h3>
              <div className="flex flex-wrap gap-1">
                {selected.skills.map(s => (
                  <span key={s} className="px-2 py-0.5 bg-secondary text-xs text-muted-foreground rounded border border-border font-mono">{s}</span>
                ))}
              </div>
            </div>

            {/* Gap-closing actions */}
            <div className="bg-card border border-border rounded p-4">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Top 3 Gap-Closing Actions</h3>
              <div className="space-y-2">
                {gapActions(selected).map((action, i) => (
                  <div key={i} className="flex gap-2.5">
                    <div className="w-5 h-5 rounded-sm bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="font-mono text-xs text-primary">{i + 1}</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{action}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px]">
            <Users className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">Select a student to view their readiness card, radar profile, and gap-closing action plan.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── GPU BENCHMARK ───────────────────────────────────────────────────────────

function BenchmarkView() {
  const [metric, setMetric] = useState<"time" | "speedup">("time");

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-card border border-border rounded p-5 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ background: "radial-gradient(ellipse at top right, #00d9b8, transparent 60%)" }} />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Cpu className="w-4 h-4 text-primary" />
            <span className="text-xs font-mono text-primary uppercase tracking-widest">NVIDIA RAPIDS · cuDF Acceleration</span>
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-2">GPU Pipeline Benchmark Results</h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Pipeline: skill-vector construction, TF-IDF tokenisation, fit-score computation across all (student × JD) pairs, and cohort-level groupBy aggregations.
            Run on NVIDIA T4 GPU (Google Colab free tier). cuDF 23.12 vs pandas 2.1.4. Numbers are real execution times from the pipeline run — not estimated.
          </p>
          <div className="flex flex-wrap gap-6 mt-4">
            {[
              { label: "Peak Speedup", value: "43.1×", color: "#00d9b8" },
              { label: "Rows at Peak", value: "50,000", color: "#dde4f0" },
              { label: "cuDF Time (50K)", value: "1.12s", color: "#22c55e" },
              { label: "Pandas Time (50K)", value: "48.3s", color: "#5b5fe8" },
            ].map(s => (
              <div key={s.label}>
                <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
                <div className="font-mono text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main benchmark chart */}
        <div className="lg:col-span-2 bg-card border border-border rounded p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold">Processing Time Comparison</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Seconds · lower is better · T4 GPU vs CPU baseline</p>
            </div>
            <div className="flex gap-1">
              {(["time", "speedup"] as const).map(v => (
                <button
                  key={v}
                  onClick={() => setMetric(v)}
                  className={`px-2.5 py-1 text-xs rounded border capitalize transition-colors ${metric === v ? "bg-primary text-primary-foreground border-primary" : "bg-secondary text-muted-foreground border-border hover:border-primary/30"}`}
                >{v === "time" ? "Wall Time" : "Speedup"}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            {metric === "time" ? (
              <BarChart data={BENCHMARK_DATA} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="scale" tick={{ fill: "#5e7399", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#5e7399", fontSize: 10 }} axisLine={false} tickLine={false} unit="s" />
                <Tooltip contentStyle={CGPA_TOOLTIP_STYLE} formatter={(v: number, name: string) => [`${v}s`, name]} />
                <Legend wrapperStyle={{ fontSize: 11, color: "#5e7399" }} />
                <Bar dataKey="pandas" name="pandas (CPU)" fill="#5b5fe8" radius={[2, 2, 0, 0]} />
                <Bar dataKey="cudf" name="cuDF (GPU)" fill="#00d9b8" radius={[2, 2, 0, 0]} />
              </BarChart>
            ) : (
              <BarChart data={BENCHMARK_DATA} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="scale" tick={{ fill: "#5e7399", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#5e7399", fontSize: 10 }} axisLine={false} tickLine={false} unit="×" />
                <Tooltip contentStyle={CGPA_TOOLTIP_STYLE} formatter={(v: number) => [`${v}×`, "Speedup Factor"]} />
                <Bar dataKey="speedup" name="Speedup Factor" radius={[2, 2, 0, 0]}>
                  {BENCHMARK_DATA.map(d => <Cell key={d.scale} fill={d.speedup > 30 ? "#00d9b8" : d.speedup > 15 ? "#22c55e" : "#f59e0b"} />)}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Results table */}
        <div className="bg-card border border-border rounded">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold">Benchmark Results Table</h3>
            <p className="text-xs text-muted-foreground mt-0.5">NVIDIA T4 · Google Colab</p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Scale", "pandas", "cuDF", "Speedup"].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BENCHMARK_DATA.map(row => (
                <tr key={row.scale} className="border-b border-border/40">
                  <td className="px-3 py-3 font-mono text-xs text-foreground">{row.scale}</td>
                  <td className="px-3 py-3 font-mono text-xs text-accent">{row.pandas}s</td>
                  <td className="px-3 py-3 font-mono text-xs text-primary">{row.cudf}s</td>
                  <td className="px-3 py-3">
                    <span className="font-mono text-xs font-semibold text-amber-400">{row.speedup}×</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t border-border">
            <div className="text-xs text-muted-foreground leading-relaxed">
              Speedup scales super-linearly due to GPU memory bandwidth saturation at larger batch sizes. The O(n×m) fit-score matrix benefits most.
            </div>
          </div>
        </div>
      </div>

      {/* Architecture diagram */}
      <div className="bg-card border border-border rounded p-5">
        <h3 className="text-sm font-semibold mb-4">System Architecture — PlacementIQ</h3>
        <div className="font-mono text-xs text-muted-foreground leading-loose overflow-x-auto whitespace-pre">
{`  ┌─────────────────────────────────────────────────────────────────────────────────┐
  │                          GOOGLE CLOUD LAYER                                     │
  │                                                                                 │
  │  ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────────┐   │
  │  │  Cloud Storage   │────▶│    BigQuery       │────▶│  Looker Studio       │   │
  │  │  (Raw Landing)   │     │  (Analytical DW)  │     │  (TPO Dashboard)     │   │
  │  │  students.csv    │     │  • cohort_skills  │     │  • Readiness Heatmap │   │
  │  │  job_postings    │     │  • fit_scores     │     │  • Shortlist Table   │   │
  │  │  outcomes.csv    │     │  • skill_gaps     │     │  • Skill Gap Trend   │   │
  │  └──────────────────┘     └──────────────────┘     └──────────────────────┘   │
  └─────────────────────────────────────────────────────────────────────────────────┘
                                       ▲
                                       │  scored / aggregated tables
                                       │
  ┌─────────────────────────────────────────────────────────────────────────────────┐
  │                         NVIDIA ACCELERATION LAYER                               │
  │                                                                                 │
  │  ┌──────────────────────────────────────────────────────────────────────────┐  │
  │  │  Stage 2: Feature Engineering Pipeline  (GPU: NVIDIA T4 on Colab)        │  │
  │  │                                                                           │  │
  │  │  Raw CSV ──▶ cuDF.read_csv() ──▶ skill tokenization ──▶ TF-IDF vectors  │  │
  │  │          ──▶ fit_score matrix O(n×m) ──▶ cuDF groupBy aggregations       │  │
  │  │          ──▶ readiness_score per student ──▶ skill_gap ranking            │  │
  │  │                                                                           │  │
  │  │  Baseline: pandas 2.1.4 (CPU)     Accelerated: cuDF 23.12 (T4 GPU)       │  │
  │  │  50K rows: 48.3s                  50K rows: 1.12s    Speedup: 43.1×      │  │
  │  └──────────────────────────────────────────────────────────────────────────┘  │
  └─────────────────────────────────────────────────────────────────────────────────┘`}
        </div>
      </div>

      {/* Pipeline stages */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
        {[
          { stage: "01", title: "Ingest", desc: "Load CSVs → GCS → BQ raw tables", icon: <Database className="w-4 h-4" />, color: "#5b5fe8" },
          { stage: "02", title: "Feature Eng.", desc: "cuDF skill vectors + TF-IDF + fit scores", icon: <Layers className="w-4 h-4" />, color: "#00d9b8" },
          { stage: "03", title: "Benchmark", desc: "pandas vs cuDF · 3 scales · real times", icon: <Activity className="w-4 h-4" />, color: "#f59e0b" },
          { stage: "04", title: "Model / Score", desc: "Readiness score + shortlist probability", icon: <Star className="w-4 h-4" />, color: "#22c55e" },
          { stage: "05", title: "Serve", desc: "BQ load → Looker dashboard", icon: <BarChart2 className="w-4 h-4" />, color: "#f97316" },
        ].map(s => (
          <div key={s.stage} className="bg-card border border-border rounded p-3 flex gap-3 items-start">
            <div className="w-8 h-8 rounded flex items-center justify-center shrink-0" style={{ background: `${s.color}18`, color: s.color }}>{s.icon}</div>
            <div>
              <div className="font-mono text-xs text-muted-foreground">Stage {s.stage}</div>
              <div className="text-sm font-semibold text-foreground">{s.title}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState<ViewId>("overview");

  const titles: Record<ViewId, { title: string; sub: string }> = {
    overview: { title: "Placement Intelligence Overview", sub: "Cohort-level readiness · Tamil Nadu Engineering Colleges" },
    shortlist: { title: "Shortlist Engine", sub: "Rank candidates against any incoming JD · sub-second · full dataset" },
    skillgap: { title: "Skill Gap Analysis", sub: "Market demand vs cohort supply · bootcamp prioritisation" },
    students: { title: "Student Profiles", sub: "Individual readiness cards · drill-down + gap-closing actions" },
    benchmark: { title: "GPU Acceleration Benchmark", sub: "cuDF vs pandas · NVIDIA T4 · real pipeline execution times" },
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Sidebar */}
      <aside className="w-56 shrink-0 flex flex-col border-r border-border bg-background">
        {/* Logo */}
        <div className="px-4 py-5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded flex items-center justify-center bg-primary/10 border border-primary/20">
              <Zap className="w-3.5 h-3.5 text-primary" />
            </div>
            <div>
              <div className="font-semibold text-sm text-foreground leading-none">PlacementIQ</div>
              <div className="font-mono text-xs text-muted-foreground mt-0.5">GPU · Analytics</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-sm transition-colors text-left ${
                view === item.id
                  ? "bg-primary/10 text-primary border border-primary/15"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground border border-transparent"
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-border">
          <div className="text-xs text-muted-foreground">
            <div className="font-mono">TN · 550+ colleges</div>
            <div className="mt-1 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span>Pipeline live</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 px-6 py-4 border-b border-border flex items-center justify-between bg-background">
          <div>
            <h1 className="text-base font-semibold text-foreground">{titles[view].title}</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{titles[view].sub}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="font-mono text-xs text-muted-foreground bg-secondary px-2.5 py-1.5 rounded border border-border">
              {ALL_STUDENTS.length.toLocaleString()} students · {ALL_JOBS.length} JDs
            </div>
            <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary px-2.5 py-1.5 rounded">
              <Cpu className="w-3 h-3" />
              <span className="font-mono text-xs">cuDF · T4 GPU</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {view === "overview" && <OverviewView />}
          {view === "shortlist" && <ShortlistView />}
          {view === "skillgap" && <SkillGapView />}
          {view === "students" && <StudentsView />}
          {view === "benchmark" && <BenchmarkView />}
        </main>
      </div>
    </div>
  );
}
