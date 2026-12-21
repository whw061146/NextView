import type {
  CodingProblem,
  CompanyPaper,
  CReviewReport,
  DomainItem,
  EnterpriseCandidate,
  EnterpriseJob,
  LLMConfig,
  ResumeParseResult,
  SampleResume,
  ScenarioItem,
  TurnMetrics,
} from './types';
import { localEngine } from './utils/localEngine';

// Static mode is enabled automatically on GitHub Pages builds (VITE_STATIC_MODE=true)
// or gracefully triggered if /api backend is unreachable.
let useLocalMode = (import.meta as any).env?.VITE_STATIC_MODE === 'true';

async function requestWithFallback<T>(url: string, options: RequestInit | undefined, fallback: () => Promise<T>): Promise<T> {
  if (useLocalMode) return fallback();
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      if (res.status === 404 || res.status === 405 || res.status >= 500) {
        useLocalMode = true;
        return fallback();
      }
      const text = await res.text();
      throw new Error(text || `HTTP ${res.status}`);
    }
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      useLocalMode = true;
      return fallback();
    }
    return (await res.json()) as T;
  } catch {
    useLocalMode = true;
    return fallback();
  }
}

export const api = {
  getOverview: () => requestWithFallback<any>('/api/overview', undefined, () => localEngine.getOverview()),

  getQuestions: (params?: { domain?: string; scenario?: string; q?: string }) => {
    const sp = new URLSearchParams();
    if (params?.domain) sp.set('domain', params.domain);
    if (params?.scenario) sp.set('scenario', params.scenario);
    if (params?.q) sp.set('q', params.q);
    return requestWithFallback<{
      domains: DomainItem[];
      scenarios: ScenarioItem[];
      papers: CompanyPaper[];
      knowledge_graph: { nodes: any[]; links: any[] };
    }>(`/api/questions?${sp.toString()}`, undefined, () => localEngine.getQuestions(params));
  },

  getCodingProblems: () =>
    requestWithFallback<CodingProblem[]>('/api/coding-problems', undefined, () => localEngine.getCodingProblems()),

  runCode: (problem_id: string, code: string) =>
    requestWithFallback<{
      passed: boolean;
      pass_count: number;
      total_count: number;
      elapsed_ms: number;
      summary: string;
      cases: { name: string; passed: boolean; detail: string }[];
    }>(
      '/api/coding/run',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem_id, code }),
      },
      () => localEngine.runCode(problem_id, code)
    ),

  resetDemo: () =>
    requestWithFallback<{ status: string; message: string }>(
      '/api/admin/reset-demo',
      { method: 'POST' },
      () => localEngine.resetDemo()
    ),

  getSampleResumes: () =>
    requestWithFallback<SampleResume[]>('/api/resumes/samples', undefined, () => localEngine.getSampleResumes()),

  parseResume: (payload: {
    resumeText: string;
    jdText: string;
    weights?: { key: string; label: string; weight: number }[];
    gamma?: number;
    file?: File | null;
  }) => {
    const fd = new FormData();
    fd.append('resume_text', payload.resumeText);
    fd.append('jd_text', payload.jdText);
    if (payload.weights) fd.append('weights_json', JSON.stringify(payload.weights));
    if (payload.gamma !== undefined) fd.append('gamma', String(payload.gamma));
    if (payload.file) fd.append('file', payload.file);
    return requestWithFallback<ResumeParseResult>(
      '/api/resumes/parse',
      { method: 'POST', body: fd },
      () => localEngine.parseResume(payload)
    );
  },

  startInterview: (body: {
    candidate_name?: string;
    role: string;
    scenario: string;
    language: string;
    first_question?: string;
    syllabus?: any[];
  }) =>
    requestWithFallback<{ session_id: string; question: string; level: number; tier: number; star_hint: string }>(
      '/api/interview/start',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
      () => localEngine.startInterview(body)
    ),

  submitInterviewTurn: (body: {
    session_id: string;
    answer: string;
    rppg_bpm: number;
    rppg_sqi: number;
    timestamp: string;
    llm_config?: LLMConfig;
  }) =>
    requestWithFallback<{
      round: number;
      metrics: TurnMetrics;
      next_question: string;
      star_hint: string;
      engine_mode: string;
    }>(
      '/api/interview/turn',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
      () => localEngine.submitInterviewTurn(body)
    ),

  finishInterview: (session_id: string) =>
    requestWithFallback<{ c_report: CReviewReport; b_candidate_id: string }>(
      '/api/interview/finish',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id }),
      },
      () => localEngine.finishInterview(session_id)
    ),

  listInterviews: () =>
    requestWithFallback<CReviewReport[]>('/api/interviews', undefined, () => localEngine.listInterviews()),

  listJobs: () =>
    requestWithFallback<EnterpriseJob[]>('/api/enterprise/jobs', undefined, () => localEngine.listJobs()),

  updateJob: (jobId: string, payload: Partial<EnterpriseJob>) =>
    requestWithFallback<EnterpriseJob>(
      `/api/enterprise/jobs/${jobId}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      () => localEngine.updateJob(jobId, payload)
    ),

  listCandidates: (jobId?: string) =>
    requestWithFallback<EnterpriseCandidate[]>(
      `/api/enterprise/candidates${jobId ? `?job_id=${jobId}` : ''}`,
      undefined,
      () => localEngine.listCandidates(jobId)
    ),

  setCandidateDecision: (candId: string, decision: string, note: string) =>
    requestWithFallback<EnterpriseCandidate>(
      `/api/enterprise/candidates/${candId}/decision`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, note }),
      },
      () => localEngine.setCandidateDecision(candId, decision, note)
    ),

  desensitize: (text: string) =>
    requestWithFallback<{ masked_text: string; records: { field: string; raw: string; masked: string; rule: string }[] }>(
      '/api/compliance/desensitize',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      },
      () => localEngine.desensitize(text)
    ),

  getAuditLogs: () =>
    requestWithFallback<{ id: number; timestamp: string; action: string; detail: string; compliance_node: string }[]>(
      '/api/compliance/audit-logs',
      undefined,
      () => localEngine.getAuditLogs()
    ),
};
