export type Lang = 'zh' | 'en';
export type TopPage = 'landing' | 'candidate' | 'enterprise' | 'mobile' | 'tech';
export type CandidateTab = 'overview' | 'resume' | 'questions' | 'interview' | 'review' | 'coding';
export type EnterpriseTab = 'jobs' | 'screening' | 'report';

export interface LLMConfig {
  api_key: string;
  base_url: string;
  model: string;
  force_demo: boolean;
}

export interface PlatformMetrics {
  registered_users: number;
  active_web_users: number;
  universities: number;
  enterprises: number;
  questions_count: number;
  satisfaction_rate: number;
  consistency_accuracy: number;
  ttft_100_concurrent: number;
  auto_filter_rate: number;
  situational_gain: number;
  countries_covered: number;
}

export interface DomainItem {
  id: string;
  name: string;
  name_en: string;
  category: string;
  count: number;
}

export interface ScenarioItem {
  id: string;
  name: string;
  name_en: string;
  focus: string;
}

export interface CompanyPaper {
  id: string;
  company: string;
  logo_text: string;
  accent: string;
  title: string;
  domain: string;
  scenario: string;
  question_count: number;
  difficulty: string;
  tags: string[];
  sample_questions: { tier: string; q: string; anchors: string[] }[];
}

export interface SampleResume {
  id: string;
  label: string;
  target_role: string;
  target_company: string;
  raw_text: string;
  jd_text: string;
}

export interface ResumeParseResult {
  parse_time_ms: number;
  source_filename: string;
  raw_text: string;
  blocks: { section: string; content: string }[];
  entities: {
    education: string[];
    experience: string[];
    responsibilities: string[];
    tech_stack: string[];
    quantified_metrics: string[];
  };
  desensitized_preview: string;
  pii_audit_logs: { field: string; raw: string; masked: string; rule: string }[];
  formula_breakdown: {
    weighted_semantic: number;
    skill_overlap_count: number;
    jd_skill_total: number;
    skill_coverage: number;
    gamma: number;
    raw_score: number;
    final_match_score: number;
    matched_skills: string[];
    missing_skills: string[];
  };
  dimension_scores: {
    key: string;
    label: string;
    weight: number;
    cosine_sim: number;
    score_100: number;
    status: 'strong' | 'medium' | 'weak';
  }[];
  weak_nodes: { node: string; reason: string; probe_strategy: string }[];
  syllabus: { round: number; tier: string; focus: string; question: string }[];
}

export interface TurnMetrics {
  star: { S: boolean; T: boolean; A: boolean; R: boolean };
  star_score: number;
  filler_hits: Record<string, number>;
  total_fillers: number;
  quality_q: number;
  anxiety_e: number;
  theta_anx: number;
  tau_l: number;
  prev_level: number;
  next_level: number;
  next_tier: 1 | 2 | 3;
  emotion_buffered: boolean;
  sim_sem: number;
  d_kl: number;
  sqi_gated: boolean;
  c_cons: number;
  flagged_verify: boolean;
  coaching_tip: string;
  turn_score: number;
}

export interface CReviewReport {
  session_id: string;
  candidate_name: string;
  role: string;
  scenario: string;
  language: string;
  created_at: string;
  overall_score: number;
  total_fillers: number;
  star_coverage: { S: number; T: number; A: number; R: number };
  video_mmmu: { perception: number; comprehension: number; adaptation: number };
  avg_bpm: number;
  avg_sqi: number;
  turn_reviews: {
    round: number;
    tier: string;
    timestamp: string;
    question: string;
    answer: string;
    score: number;
    star: { S: boolean; T: boolean; A: boolean; R: boolean };
    missing_star: string[];
    filler_hits: Record<string, number>;
    anxiety: number;
    c_cons: number;
    rppg_bpm: number;
    rppg_sqi: number;
    coaching_tip: string;
    ai_rewrite: string;
  }[];
  weak_drills: { dim: string; tip: string; drill_q: string }[];
  estimated_gain_note: string;
  local_video_url?: string;
}

export interface EnterpriseJob {
  id: string;
  title: string;
  department: string;
  location: string;
  languages: string[];
  applicants_total: number;
  parsed_avg_sec: number;
  auto_filtered_pct: number;
  hard_skill_gamma: number;
  hard_skills: string[];
  anti_cheat: { gaze_monitor: boolean; screen_switch: boolean; voiceprint_verify: boolean };
  weights: { key: string; label: string; weight: number }[];
}

export interface EvidenceClip {
  id: string;
  window: string;
  type: 'verify' | 'highlight' | 'info';
  label: string;
  consistency: number;
  resume_claim: string;
  round_statement: string;
  multimodal_cue: string;
  suggested_followups: string[];
}

export interface EnterpriseCandidate {
  id: string;
  name: string;
  school: string;
  major: string;
  job_id: string;
  job_title: string;
  language: string;
  match_score: number;
  overall_score: number;
  status: string;
  decision: string;
  decision_note: string;
  interview_date: string;
  duration_min: number;
  consistency_status: string;
  consistency_score: number;
  rppg_avg_bpm: number;
  rppg_avg_sqi: number;
  anti_cheat: {
    level: string;
    impersonation: string;
    reading_script: string;
    screen_switch: string;
  };
  summary: string;
  radar: { name: string; score: number }[];
  catmind_personality: {
    communication_style: string;
    stress_resilience: string;
    collaboration_tendency: string;
    video_mmmu: { perception: number; comprehension: number; adaptation: number };
  };
  strengths: { dim: string; detail: string }[];
  weaknesses: { dim: string; detail: string }[];
  timeline: {
    timestamps: string[];
    text_semantic: number[];
    audio_prosody: number[];
    micro_motion: number[];
    rppg_bpm: number[];
    sqi: number[];
    consistency: number[];
  };
  evidence_clips: EvidenceClip[];
}

export interface CodingProblem {
  id: string;
  title: string;
  difficulty: string;
  tag: string;
  acceptance: string;
  description: string;
  starter_code: string;
  hints: string[];
  reference_solution: string;
  complexity: string;
}

export interface InterviewLaunchContext {
  role: string;
  scenario: string;
  language: string;
  firstQuestion?: string;
  syllabus?: { round: number; tier: string; focus: string; question: string }[];
  candidateName?: string;
}
