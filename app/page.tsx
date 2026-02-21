'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  TbCompass,
  TbSearch,
  TbFileText,
  TbReportAnalytics,
  TbChevronDown,
  TbChevronUp,
  TbX,
  TbCheck,
  TbAlertTriangle,
  TbRefresh,
  TbBriefcase,
  TbBook,
  TbTarget,
  TbRocket,
  TbClock,
  TbAward,
  TbBulb,
  TbRoute,
  TbCircleCheck,
  TbLoader2,
  TbSparkles,
  TbSchool,
  TbInfoCircle
} from 'react-icons/tb'

// ============ CONSTANTS ============

const MANAGER_AGENT_ID = '699961db0fc64800c899badb'

const GLASS_STYLE = 'bg-white/75 backdrop-blur-2xl border border-white/18 shadow-lg'

// ============ TYPES ============

interface ScoreBreakdown {
  structure_formatting?: number;
  content_quality?: number;
  keyword_optimization?: number;
  impact_achievements?: number;
  ats_compatibility?: number;
}

interface ImprovementSuggestion {
  category?: string;
  suggestion?: string;
  example?: string;
}

interface ResumeAnalysis {
  resume_score?: number;
  score_breakdown?: ScoreBreakdown;
  strengths?: string[];
  weaknesses?: string[];
  improvement_suggestions?: ImprovementSuggestion[];
}

interface MissingSkill {
  skill?: string;
  priority?: string;
  relevance?: string;
}

interface JobMatch {
  title?: string;
  fit_percentage?: number;
  rationale?: string;
  key_requirements?: string[];
}

interface SkillsAnalysis {
  current_skills?: string[];
  missing_skills?: MissingSkill[];
  job_matches?: JobMatch[];
}

interface Course {
  title?: string;
  provider?: string;
  duration?: string;
  skill_addressed?: string;
  relevance_tag?: string;
}

interface RoadmapPhase {
  title?: string;
  milestones?: string[];
}

interface Roadmap {
  phase_1_30_days?: RoadmapPhase;
  phase_2_60_days?: RoadmapPhase;
  phase_3_90_days?: RoadmapPhase;
}

interface LearningPlan {
  courses?: Course[];
  roadmap?: Roadmap;
  next_steps?: string[];
}

interface CareerData {
  executive_summary?: string;
  resume_analysis?: ResumeAnalysis;
  skills_analysis?: SkillsAnalysis;
  learning_plan?: LearningPlan;
}

// ============ SAMPLE DATA ============

const SAMPLE_DATA: CareerData = {
  executive_summary: "Based on the comprehensive analysis of your resume and career goals, you show strong potential for a transition into Data Science. Your background in software engineering provides a solid foundation, but targeted upskilling in machine learning, statistical analysis, and data visualization will be essential. Your resume scores well in structure but needs improvement in quantifying achievements and ATS keyword optimization. With a focused 90-day learning plan, you can significantly improve your competitiveness for Data Science roles.",
  resume_analysis: {
    resume_score: 68,
    score_breakdown: {
      structure_formatting: 16,
      content_quality: 18,
      keyword_optimization: 12,
      impact_achievements: 13,
      ats_compatibility: 9
    },
    strengths: [
      "Clean and professional formatting with consistent styling",
      "Strong technical skills section covering multiple programming languages",
      "Good use of action verbs to describe responsibilities",
      "Education section is well-structured with relevant coursework",
      "Project portfolio demonstrates practical experience"
    ],
    weaknesses: [
      "Lacks quantifiable achievements and measurable impact metrics",
      "Missing data science-specific keywords like ML, NLP, deep learning",
      "Summary section is generic and does not highlight career transition goals",
      "No mention of relevant certifications or ongoing education",
      "Work experience descriptions focus on duties rather than outcomes"
    ],
    improvement_suggestions: [
      { category: "Quantify Impact", suggestion: "Add metrics and numbers to each bullet point", example: "Changed 'Improved application performance' to 'Optimized application performance by 40%, reducing page load time from 3.2s to 1.9s'" },
      { category: "ATS Keywords", suggestion: "Include data science keywords throughout your resume", example: "Add terms like 'machine learning', 'Python', 'TensorFlow', 'data pipeline', 'statistical modeling' in context" },
      { category: "Professional Summary", suggestion: "Rewrite summary to highlight transition goals and transferable skills", example: "Software Engineer with 5+ years of experience transitioning to Data Science, bringing expertise in Python, SQL, and statistical analysis" },
      { category: "Certifications", suggestion: "Add a dedicated certifications section", example: "Include Google Data Analytics Certificate, AWS ML Specialty, or relevant Coursera specializations" }
    ]
  },
  skills_analysis: {
    current_skills: ["Python", "JavaScript", "SQL", "Git", "REST APIs", "React", "Node.js", "PostgreSQL", "Docker", "Agile/Scrum"],
    missing_skills: [
      { skill: "Machine Learning", priority: "High", relevance: "Core requirement for 95% of Data Scientist roles" },
      { skill: "TensorFlow / PyTorch", priority: "High", relevance: "Industry standard deep learning frameworks" },
      { skill: "Statistical Analysis", priority: "High", relevance: "Foundation for data-driven decision making" },
      { skill: "Data Visualization (Tableau/Power BI)", priority: "Medium", relevance: "Essential for communicating insights to stakeholders" },
      { skill: "Natural Language Processing", priority: "Medium", relevance: "Growing specialization area in DS" },
      { skill: "Apache Spark", priority: "Low", relevance: "Big data processing for enterprise roles" }
    ],
    job_matches: [
      { title: "Junior Data Scientist", fit_percentage: 72, rationale: "Your Python and SQL skills provide a strong base. ML knowledge gap can be bridged with focused learning.", key_requirements: ["Python", "Machine Learning", "SQL", "Statistics"] },
      { title: "Data Analyst", fit_percentage: 85, rationale: "Excellent fit with current skill set. Strong SQL and programming background aligns well.", key_requirements: ["SQL", "Python", "Data Visualization", "Excel"] },
      { title: "ML Engineer", fit_percentage: 58, rationale: "Software engineering background is valuable, but requires significant ML/DL expertise.", key_requirements: ["Python", "TensorFlow", "Docker", "MLOps"] },
      { title: "Business Intelligence Analyst", fit_percentage: 78, rationale: "Technical skills translate well. Focus on BI tools and domain knowledge.", key_requirements: ["SQL", "Tableau", "Data Modeling", "ETL"] }
    ]
  },
  learning_plan: {
    courses: [
      { title: "Machine Learning Specialization", provider: "Coursera (Stanford)", duration: "3 months", skill_addressed: "Machine Learning", relevance_tag: "Critical" },
      { title: "Deep Learning with TensorFlow", provider: "Udacity", duration: "2 months", skill_addressed: "TensorFlow", relevance_tag: "High" },
      { title: "Statistics for Data Science", provider: "edX (MIT)", duration: "6 weeks", skill_addressed: "Statistical Analysis", relevance_tag: "Critical" },
      { title: "Data Visualization with Tableau", provider: "Coursera (UC Davis)", duration: "4 weeks", skill_addressed: "Data Visualization", relevance_tag: "Medium" },
      { title: "NLP with Python", provider: "Udemy", duration: "5 weeks", skill_addressed: "Natural Language Processing", relevance_tag: "Medium" }
    ],
    roadmap: {
      phase_1_30_days: {
        title: "Foundation Building",
        milestones: [
          "Complete Statistics for Data Science course",
          "Start Machine Learning Specialization (Module 1-2)",
          "Build 2 data analysis projects using Python and pandas",
          "Update resume with data science keywords and metrics",
          "Set up a GitHub portfolio for data science projects"
        ]
      },
      phase_2_60_days: {
        title: "Skill Development",
        milestones: [
          "Complete Machine Learning Specialization (Module 3-4)",
          "Begin Deep Learning with TensorFlow course",
          "Complete Data Visualization with Tableau course",
          "Build an end-to-end ML project for portfolio",
          "Start networking on LinkedIn with Data Science professionals"
        ]
      },
      phase_3_90_days: {
        title: "Career Launch Preparation",
        milestones: [
          "Complete remaining courses and earn certificates",
          "Build 2 more portfolio projects showcasing different ML techniques",
          "Apply to 15-20 targeted Data Scientist and Data Analyst positions",
          "Prepare for technical interviews with practice problems",
          "Attend 2-3 data science meetups or virtual conferences"
        ]
      }
    },
    next_steps: [
      "Enroll in the Statistics for Data Science course on edX this week",
      "Join the r/datascience community and Kaggle to stay engaged",
      "Schedule weekly 2-hour blocks dedicated to learning and project work",
      "Connect with 5 data science professionals on LinkedIn this month",
      "Bookmark and review 3 Data Scientist job descriptions to understand requirements"
    ]
  }
}

// ============ HELPER FUNCTIONS ============

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function parseAgentData(rawData: unknown): CareerData | null {
  let data = rawData
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      const jsonMatch = (data as string).match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        try {
          data = JSON.parse(jsonMatch[0])
        } catch {
          return null
        }
      } else {
        return null
      }
    }
  }
  if (!data || typeof data !== 'object') return null

  const d = data as Record<string, unknown>
  return {
    executive_summary: (d.executive_summary ?? d.executiveSummary ?? '') as string,
    resume_analysis: (d.resume_analysis ?? d.resumeAnalysis ?? undefined) as ResumeAnalysis | undefined,
    skills_analysis: (d.skills_analysis ?? d.skillsAnalysis ?? undefined) as SkillsAnalysis | undefined,
    learning_plan: (d.learning_plan ?? d.learningPlan ?? undefined) as LearningPlan | undefined,
  }
}

function getScoreColor(score: number): string {
  if (score < 40) return 'hsl(0, 84%, 60%)'
  if (score <= 70) return 'hsl(45, 95%, 50%)'
  return 'hsl(160, 85%, 35%)'
}

function getScoreLabel(score: number): string {
  if (score < 40) return 'Needs Work'
  if (score <= 70) return 'Good'
  return 'Excellent'
}

function getPriorityColor(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'bg-red-100 text-red-700 border-red-200'
  if (p === 'medium') return 'bg-amber-100 text-amber-700 border-amber-200'
  return 'bg-blue-100 text-blue-700 border-blue-200'
}

function getRelevanceTagColor(tag: string): string {
  const t = (tag ?? '').toLowerCase()
  if (t === 'critical') return 'bg-red-100 text-red-700 border-red-200'
  if (t === 'high') return 'bg-emerald-100 text-emerald-700 border-emerald-200'
  return 'bg-sky-100 text-sky-700 border-sky-200'
}

// ============ INLINE COMPONENTS ============

function ScoreRing({ score, size = 140 }: { score: number; size?: number }) {
  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const progress = (score / 100) * circumference
  const color = getScoreColor(score)

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="hsl(160, 25%, 90%)" strokeWidth={strokeWidth} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={strokeWidth} fill="none" strokeDasharray={circumference} strokeDashoffset={circumference - progress} strokeLinecap="round" className="transition-all duration-1000" />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold" style={{ color }}>{score}</span>
        <span className="text-xs text-muted-foreground">/100</span>
      </div>
    </div>
  )
}

function ScoreBreakdownBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value}/{max}</span>
      </div>
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function SkeletonResults() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3 mb-4">
        <TbLoader2 className="h-5 w-5 animate-spin text-primary" />
        <span className="text-sm font-medium text-muted-foreground">Analyzing your career profile...</span>
      </div>
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-44 rounded-xl" />
        <Skeleton className="h-44 rounded-xl" />
      </div>
      <Skeleton className="h-36 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
      <Skeleton className="h-56 w-full rounded-xl" />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[500px] text-center px-8">
      <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
        <TbReportAnalytics className="h-10 w-10 text-primary" />
      </div>
      <h3 className="text-xl font-semibold mb-2 text-foreground">Ready to Analyze Your Career</h3>
      <p className="text-muted-foreground text-sm max-w-sm leading-relaxed">
        Paste your resume, add your skills, and specify your career interest. We will provide a comprehensive analysis with a personalized learning roadmap.
      </p>
      <div className="mt-8 grid grid-cols-3 gap-6 max-w-md">
        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <TbFileText className="h-5 w-5 text-primary" />
          </div>
          <span className="text-xs text-muted-foreground">Resume Score</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <TbTarget className="h-5 w-5 text-primary" />
          </div>
          <span className="text-xs text-muted-foreground">Skill Gaps</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <TbRoute className="h-5 w-5 text-primary" />
          </div>
          <span className="text-xs text-muted-foreground">Learning Plan</span>
        </div>
      </div>
    </div>
  )
}

function ExecutiveSummarySection({ summary }: { summary: string }) {
  if (!summary) return null
  return (
    <div className={`${GLASS_STYLE} rounded-xl p-5 border-l-4 border-l-primary`}>
      <div className="flex items-center gap-2 mb-3">
        <TbSparkles className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-base">Executive Summary</h3>
      </div>
      <div className="text-sm text-muted-foreground leading-relaxed">{renderMarkdown(summary)}</div>
    </div>
  )
}

function ResumeScoreSection({ analysis }: { analysis: ResumeAnalysis }) {
  const [suggestionsOpen, setSuggestionsOpen] = useState<Record<number, boolean>>({})
  const score = analysis?.resume_score ?? 0
  const breakdown = analysis?.score_breakdown
  const strengths = Array.isArray(analysis?.strengths) ? analysis.strengths : []
  const weaknesses = Array.isArray(analysis?.weaknesses) ? analysis.weaknesses : []
  const suggestions = Array.isArray(analysis?.improvement_suggestions) ? analysis.improvement_suggestions : []

  const toggleSuggestion = (idx: number) => {
    setSuggestionsOpen(prev => ({ ...prev, [idx]: !prev[idx] }))
  }

  return (
    <div className={`${GLASS_STYLE} rounded-xl p-5`}>
      <div className="flex items-center gap-2 mb-5">
        <TbAward className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-base">Resume Score</h3>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex flex-col items-center gap-2">
          <ScoreRing score={score} />
          <Badge variant="secondary" className="text-xs">
            {getScoreLabel(score)}
          </Badge>
        </div>

        <div className="flex-1 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Score Breakdown</h4>
          <ScoreBreakdownBar label="Structure & Formatting" value={breakdown?.structure_formatting ?? 0} max={20} />
          <ScoreBreakdownBar label="Content Quality" value={breakdown?.content_quality ?? 0} max={25} />
          <ScoreBreakdownBar label="Keyword Optimization" value={breakdown?.keyword_optimization ?? 0} max={20} />
          <ScoreBreakdownBar label="Impact & Achievements" value={breakdown?.impact_achievements ?? 0} max={20} />
          <ScoreBreakdownBar label="ATS Compatibility" value={breakdown?.ats_compatibility ?? 0} max={15} />
        </div>
      </div>

      <Separator className="my-5" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <TbCheck className="h-3.5 w-3.5 text-emerald-600" />
            Strengths
          </h4>
          <ul className="space-y-2">
            {strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <TbCircleCheck className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <TbAlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            Weaknesses
          </h4>
          <ul className="space-y-2">
            {weaknesses.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <TbAlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {suggestions.length > 0 && (
        <>
          <Separator className="my-5" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
            <TbBulb className="h-3.5 w-3.5 text-amber-500" />
            Improvement Suggestions
          </h4>
          <div className="space-y-2">
            {suggestions.map((sug, i) => (
              <Collapsible key={i} open={!!suggestionsOpen[i]} onOpenChange={() => toggleSuggestion(i)}>
                <CollapsibleTrigger asChild>
                  <button className="w-full flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary/80 transition-colors text-left">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">{sug?.category ?? 'General'}</Badge>
                      <span className="text-sm font-medium">{sug?.suggestion ?? ''}</span>
                    </div>
                    {suggestionsOpen[i] ? <TbChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <TbChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="px-3 pb-3 pt-2 ml-3 border-l-2 border-primary/30 mt-1">
                    <p className="text-xs text-muted-foreground font-medium mb-1">Example:</p>
                    <p className="text-sm italic text-foreground/80">{sug?.example ?? ''}</p>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function SkillGapsSection({ analysis }: { analysis: SkillsAnalysis }) {
  const currentSkills = Array.isArray(analysis?.current_skills) ? analysis.current_skills : []
  const missingSkills = Array.isArray(analysis?.missing_skills) ? analysis.missing_skills : []

  return (
    <div className={`${GLASS_STYLE} rounded-xl p-5`}>
      <div className="flex items-center gap-2 mb-5">
        <TbTarget className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-base">Skills Analysis</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Your Skills</h4>
          <div className="flex flex-wrap gap-2">
            {currentSkills.map((skill, i) => (
              <Badge key={i} className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200 transition-colors">
                {skill}
              </Badge>
            ))}
            {currentSkills.length === 0 && <span className="text-sm text-muted-foreground">No skills detected</span>}
          </div>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Missing Skills</h4>
          <div className="space-y-2">
            {missingSkills.map((ms, i) => (
              <div key={i} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-secondary/40">
                <span className="text-sm font-medium">{ms?.skill ?? 'Unknown'}</span>
                <Badge variant="outline" className={`text-[10px] ${getPriorityColor(ms?.priority ?? '')}`}>
                  {ms?.priority ?? 'N/A'}
                </Badge>
              </div>
            ))}
            {missingSkills.length === 0 && <span className="text-sm text-muted-foreground">No skill gaps found</span>}
          </div>
        </div>
      </div>

      {missingSkills.length > 0 && (
        <div className="mt-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Skill Relevance</h4>
          <div className="space-y-1.5">
            {missingSkills.map((ms, i) => (
              <div key={i} className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{ms?.skill ?? 'Unknown'}:</span>{' '}
                {ms?.relevance ?? 'No details available'}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function JobMatchesSection({ matches }: { matches: JobMatch[] }) {
  const [expandedJob, setExpandedJob] = useState<number | null>(null)
  const jobs = Array.isArray(matches) ? matches : []

  if (jobs.length === 0) return null

  return (
    <div className={`${GLASS_STYLE} rounded-xl p-5`}>
      <div className="flex items-center gap-2 mb-5">
        <TbBriefcase className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-base">Job Matches</h3>
      </div>

      <div className="space-y-3">
        {jobs.map((job, i) => {
          const fitPct = job?.fit_percentage ?? 0
          const isExpanded = expandedJob === i
          return (
            <div key={i} className="rounded-lg border border-border/50 overflow-hidden bg-secondary/20 hover:bg-secondary/40 transition-colors">
              <button className="w-full p-4 text-left" onClick={() => setExpandedJob(isExpanded ? null : i)}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-sm">{job?.title ?? 'Untitled Role'}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium" style={{ color: getScoreColor(fitPct) }}>{fitPct}% fit</span>
                    {isExpanded ? <TbChevronUp className="h-4 w-4 text-muted-foreground" /> : <TbChevronDown className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${fitPct}%`, background: getScoreColor(fitPct) }} />
                </div>
              </button>
              {isExpanded && (
                <div className="px-4 pb-4 space-y-3 border-t border-border/30 pt-3">
                  <p className="text-sm text-muted-foreground">{job?.rationale ?? ''}</p>
                  {Array.isArray(job?.key_requirements) && job.key_requirements.length > 0 && (
                    <div>
                      <span className="text-xs font-medium text-muted-foreground">Key Requirements:</span>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {job.key_requirements.map((req, j) => (
                          <Badge key={j} variant="outline" className="text-[10px]">{req}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function CoursesSection({ courses }: { courses: Course[] }) {
  const items = Array.isArray(courses) ? courses : []
  if (items.length === 0) return null

  return (
    <div className={`${GLASS_STYLE} rounded-xl p-5`}>
      <div className="flex items-center gap-2 mb-5">
        <TbSchool className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-base">Recommended Courses</h3>
      </div>

      <div className="space-y-3">
        {items.map((course, i) => (
          <div key={i} className="p-4 rounded-lg border border-border/50 bg-secondary/20">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h4 className="font-medium text-sm">{course?.title ?? 'Untitled Course'}</h4>
              {course?.relevance_tag && (
                <Badge variant="outline" className={`text-[10px] shrink-0 ${getRelevanceTagColor(course.relevance_tag)}`}>
                  {course.relevance_tag}
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              {course?.provider && (
                <span className="flex items-center gap-1">
                  <TbBook className="h-3.5 w-3.5" />
                  {course.provider}
                </span>
              )}
              {course?.duration && (
                <span className="flex items-center gap-1">
                  <TbClock className="h-3.5 w-3.5" />
                  {course.duration}
                </span>
              )}
              {course?.skill_addressed && (
                <span className="flex items-center gap-1">
                  <TbTarget className="h-3.5 w-3.5" />
                  {course.skill_addressed}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function RoadmapSection({ plan }: { plan: LearningPlan }) {
  const roadmap = plan?.roadmap
  const nextSteps = Array.isArray(plan?.next_steps) ? plan.next_steps : []

  const phases = [
    { key: 'phase_1_30_days' as const, label: 'Days 1-30', data: roadmap?.phase_1_30_days },
    { key: 'phase_2_60_days' as const, label: 'Days 31-60', data: roadmap?.phase_2_60_days },
    { key: 'phase_3_90_days' as const, label: 'Days 61-90', data: roadmap?.phase_3_90_days },
  ]

  const hasRoadmap = phases.some(p => p.data?.title || (Array.isArray(p.data?.milestones) && p.data.milestones.length > 0))

  if (!hasRoadmap && nextSteps.length === 0) return null

  return (
    <div className={`${GLASS_STYLE} rounded-xl p-5`}>
      <div className="flex items-center gap-2 mb-5">
        <TbRoute className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-base">30-60-90 Day Roadmap</h3>
      </div>

      {hasRoadmap && (
        <div className="relative space-y-0">
          {phases.map((phase, i) => {
            if (!phase.data) return null
            const milestones = Array.isArray(phase.data?.milestones) ? phase.data.milestones : []
            const isLast = i === phases.length - 1
            return (
              <div key={phase.key} className="relative flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0 z-10">
                    {i + 1}
                  </div>
                  {!isLast && <div className="w-0.5 flex-1 bg-primary/20 min-h-[20px]" />}
                </div>
                <div className={`flex-1 ${!isLast ? 'pb-6' : 'pb-0'}`}>
                  <div className="mb-1">
                    <Badge variant="outline" className="text-[10px] mb-1">{phase.label}</Badge>
                    <h4 className="font-semibold text-sm">{phase.data?.title ?? ''}</h4>
                  </div>
                  <ul className="space-y-1.5 mt-2">
                    {milestones.map((m, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <TbCircleCheck className="h-4 w-4 text-primary/60 mt-0.5 shrink-0" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {nextSteps.length > 0 && (
        <>
          <Separator className="my-5" />
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
              <TbRocket className="h-3.5 w-3.5 text-primary" />
              Immediate Next Steps
            </h4>
            <ol className="space-y-2">
              {nextSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary shrink-0 mt-0.5">{i + 1}</span>
                  <span className="text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}
    </div>
  )
}

function AgentStatusPanel({ activeAgentId, isLoading }: { activeAgentId: string | null; isLoading: boolean }) {
  const agents = [
    { id: MANAGER_AGENT_ID, name: 'Career Mentor Coordinator', purpose: 'Orchestrates all sub-agents' },
    { id: 'sub-resume', name: 'Resume Analyst', purpose: 'Scores and analyzes resumes' },
    { id: 'sub-skills', name: 'Skills & Job Matcher', purpose: 'Identifies gaps and matches' },
    { id: 'sub-learning', name: 'Learning Roadmap', purpose: 'Creates learning plans' },
  ]

  return (
    <div className={`${GLASS_STYLE} rounded-xl p-4 mt-6`}>
      <div className="flex items-center gap-2 mb-3">
        <TbInfoCircle className="h-4 w-4 text-muted-foreground" />
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Agent Status</h4>
      </div>
      <div className="space-y-1.5">
        {agents.map((agent) => {
          const isActive = isLoading && (activeAgentId === agent.id || (activeAgentId === MANAGER_AGENT_ID && agent.id !== MANAGER_AGENT_ID))
          return (
            <div key={agent.id} className="flex items-center gap-2 text-xs">
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'}`} />
              <span className={`font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>{agent.name}</span>
              <span className="text-muted-foreground/60 hidden sm:inline">- {agent.purpose}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============ ERROR BOUNDARY ============

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============ MAIN PAGE ============

export default function Page() {
  // Form state
  const [resumeText, setResumeText] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [careerInterest, setCareerInterest] = useState('')

  // Validation
  const [showValidation, setShowValidation] = useState(false)

  // Agent state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<CareerData | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Displayed data
  const displayData = showSample ? SAMPLE_DATA : data

  const handleAddSkill = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const trimmed = skillInput.trim()
      if (trimmed && !skills.includes(trimmed)) {
        setSkills(prev => [...prev, trimmed])
      }
      setSkillInput('')
    }
  }, [skillInput, skills])

  const handleRemoveSkill = useCallback((skill: string) => {
    setSkills(prev => prev.filter(s => s !== skill))
  }, [])

  const handleAnalyze = useCallback(async () => {
    setShowValidation(true)
    if (!resumeText.trim() || !careerInterest.trim()) return

    setLoading(true)
    setError(null)
    setData(null)
    setActiveAgentId(MANAGER_AGENT_ID)
    setShowSample(false)

    try {
      const message = `Resume: ${resumeText.trim()}\n\nSkills: ${skills.join(', ')}\n\nCareer Interest: ${careerInterest.trim()}`
      const result = await callAIAgent(message, MANAGER_AGENT_ID)

      if (result.success) {
        const parsed = parseAgentData(result?.response?.result)
        if (parsed) {
          setData(parsed)
        } else {
          setError('Unable to parse the agent response. Please try again.')
        }
      } else {
        setError(result?.error ?? result?.response?.message ?? 'An error occurred while analyzing your career profile.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [resumeText, skills, careerInterest])

  const handleRetry = useCallback(() => {
    setError(null)
    handleAnalyze()
  }, [handleAnalyze])

  const resumeAnalysis = displayData?.resume_analysis
  const skillsAnalysis = displayData?.skills_analysis
  const learningPlan = displayData?.learning_plan
  const executiveSummary = displayData?.executive_summary ?? ''

  const hasResults = !!(executiveSummary || resumeAnalysis || skillsAnalysis || learningPlan)

  return (
    <ErrorBoundary>
      <div className="min-h-screen font-sans" style={{ background: 'linear-gradient(135deg, hsl(160, 40%, 94%) 0%, hsl(180, 35%, 93%) 30%, hsl(160, 35%, 95%) 60%, hsl(140, 40%, 94%) 100%)' }}>
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-white/18" style={{ background: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <TbCompass className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground tracking-tight">CareerPath AI</h1>
                <p className="text-xs text-muted-foreground">Career Mentor & Resume Coach</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={showSample} onCheckedChange={setShowSample} />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Panel — Input Form */}
            <div className="w-full lg:w-[40%] shrink-0">
              <div className="sticky top-24">
                <div className={`${GLASS_STYLE} rounded-xl p-6`} style={{ background: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
                  <h2 className="font-semibold text-base mb-5 flex items-center gap-2">
                    <TbFileText className="h-5 w-5 text-primary" />
                    Your Career Profile
                  </h2>

                  <div className="space-y-5">
                    {/* Resume Textarea */}
                    <div>
                      <Label htmlFor="resume" className="text-sm font-medium mb-1.5 block">
                        Resume <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        id="resume"
                        placeholder="Paste your resume here..."
                        className={`min-h-[200px] resize-y text-sm bg-white/50 ${showValidation && !resumeText.trim() ? 'border-destructive ring-1 ring-destructive/30' : ''}`}
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                      />
                      {showValidation && !resumeText.trim() && (
                        <p className="text-xs text-destructive mt-1">Resume is required</p>
                      )}
                    </div>

                    {/* Skills Tag Input */}
                    <div>
                      <Label htmlFor="skills" className="text-sm font-medium mb-1.5 block">Skills</Label>
                      {skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {skills.map((skill) => (
                            <Badge key={skill} className="bg-emerald-100 text-emerald-700 border-emerald-200 pl-2 pr-1 py-1 flex items-center gap-1 text-xs">
                              {skill}
                              <button onClick={() => handleRemoveSkill(skill)} className="hover:bg-emerald-200 rounded-full p-0.5 transition-colors">
                                <TbX className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                      <Input
                        id="skills"
                        placeholder="Type a skill and press Enter"
                        className="text-sm bg-white/50"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={handleAddSkill}
                      />
                    </div>

                    {/* Career Interest */}
                    <div>
                      <Label htmlFor="career" className="text-sm font-medium mb-1.5 block">
                        Career Interest <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="career"
                        placeholder="e.g., Data Scientist, Product Manager"
                        className={`text-sm bg-white/50 ${showValidation && !careerInterest.trim() ? 'border-destructive ring-1 ring-destructive/30' : ''}`}
                        value={careerInterest}
                        onChange={(e) => setCareerInterest(e.target.value)}
                      />
                      {showValidation && !careerInterest.trim() && (
                        <p className="text-xs text-destructive mt-1">Career interest is required</p>
                      )}
                    </div>

                    {/* CTA Button */}
                    <Button
                      onClick={handleAnalyze}
                      disabled={loading}
                      className="w-full h-11 text-sm font-semibold bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 hover:shadow-lg hover:shadow-primary/25"
                    >
                      {loading ? (
                        <>
                          <TbLoader2 className="h-4 w-4 animate-spin mr-2" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <TbSearch className="h-4 w-4 mr-2" />
                          Analyze My Career
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Agent Status */}
                <AgentStatusPanel activeAgentId={activeAgentId} isLoading={loading} />
              </div>
            </div>

            {/* Right Panel — Results */}
            <div className="w-full lg:w-[60%]">
              <ScrollArea className="h-full">
                {loading && !displayData && <SkeletonResults />}

                {error && !loading && (
                  <div className={`${GLASS_STYLE} rounded-xl p-6 text-center`}>
                    <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                      <TbAlertTriangle className="h-7 w-7 text-destructive" />
                    </div>
                    <h3 className="font-semibold mb-2">Something went wrong</h3>
                    <p className="text-sm text-muted-foreground mb-4 max-w-sm mx-auto">{error}</p>
                    <Button onClick={handleRetry} variant="outline" className="gap-2">
                      <TbRefresh className="h-4 w-4" />
                      Try Again
                    </Button>
                  </div>
                )}

                {!loading && !error && !hasResults && <EmptyState />}

                {hasResults && (
                  <div className="space-y-5">
                    {/* Executive Summary */}
                    {executiveSummary && <ExecutiveSummarySection summary={executiveSummary} />}

                    {/* Resume Score */}
                    {resumeAnalysis && <ResumeScoreSection analysis={resumeAnalysis} />}

                    {/* Skills Analysis */}
                    {skillsAnalysis && <SkillGapsSection analysis={skillsAnalysis} />}

                    {/* Job Matches */}
                    {Array.isArray(skillsAnalysis?.job_matches) && (skillsAnalysis?.job_matches?.length ?? 0) > 0 && (
                      <JobMatchesSection matches={skillsAnalysis.job_matches} />
                    )}

                    {/* Courses */}
                    {learningPlan && Array.isArray(learningPlan?.courses) && (learningPlan?.courses?.length ?? 0) > 0 && (
                      <CoursesSection courses={learningPlan.courses} />
                    )}

                    {/* Roadmap & Next Steps */}
                    {learningPlan && <RoadmapSection plan={learningPlan} />}
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
