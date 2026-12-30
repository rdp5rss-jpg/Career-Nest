import type {
  AnnouncementItem,
  ApplicationRecord,
  AtsAnalysisResult,
  AuthUser,
  CareerTrackId,
  ContactMessageRecord,
  InterviewFeedbackResult,
  JobListing,
  QuizResultRecord,
  SavedResumeRecord,
  StudentProject,
} from '../types';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const startedAt = performance.now();
  const method = (init.method || 'GET').toUpperCase();
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      headers,
      credentials: 'include',
    });
  } catch (err) {
    recordApiActivity(path, method, 0, performance.now() - startedAt);
    throw err;
  }
  recordApiActivity(path, method, res.status, performance.now() - startedAt);

  const text = await res.text();
  let json: { success?: boolean; data?: T; error?: string; code?: string } = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    throw new ApiError('Unexpected server response.', res.status);
  }

  if (!res.ok || json.success === false) {
    throw new ApiError(
      json.error || `Request failed (${res.status})`,
      res.status,
      json.code
    );
  }

  return json.data as T;
}

function recordApiActivity(
  path: string,
  method: string,
  statusCode: number,
  durationMs: number
): void {
  const pathname = path.split('?')[0];
  if (
    !pathname.startsWith('/api/') ||
    pathname === '/api/admin/logs' ||
    pathname === '/api/students/logs'
  ) return;

  void fetch('/api/admin/logs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    keepalive: true,
    body: JSON.stringify({
      method,
      path: pathname,
      statusCode,
      durationMs: Math.round(durationMs),
    }),
  })
    .then((response) => {
      if (!response.ok) console.warn('Career Nest could not record API activity.');
    })
    .catch(() => console.warn('Career Nest could not record API activity.'));
}

export const api = {
  health: () =>
    request<{
      ok: boolean;
      databaseConfigured: boolean;
      databaseConnected: boolean;
      databaseError?: string;
      aiConfigured: boolean;
      model: string;
    }>('/api/health'),

  auth: {
    me: () => request<{ user: AuthUser | null; appliedJobIds: string[] }>('/api/auth/me'),
    register: (payload: {
      fullName: string;
      email: string;
      password: string;
      college?: string;
      branch?: string;
      graduationYear?: number;
      cgpa?: number;
    }) =>
      request<{ user: AuthUser; appliedJobIds: string[] }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    login: (payload: {
      email: string;
      password: string;
      keepSignedIn?: boolean;
      expectedRole?: 'student' | 'admin';
    }) =>
      request<{ user: AuthUser; appliedJobIds: string[] }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    logout: () => request<{ loggedOut: boolean }>('/api/auth/logout', { method: 'POST' }),
    changePassword: (payload: { currentPassword: string; newPassword: string }) =>
      request<{ updated: boolean }>('/api/auth/change-password', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
  },

  student: {
    getActivityLogs: () =>
      request<{
        logs: {
          id: string;
          method: string;
          path: string;
          statusCode: number;
          durationMs: number;
          level: 'info' | 'warning' | 'error';
          createdAt: string;
        }[];
      }>('/api/students/logs'),
    updateProfile: (payload: Partial<AuthUser>) =>
      request<{ user: AuthUser }>('/api/students/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    saveSkills: (skillsChecked: string[]) =>
      request<{ skillsChecked: string[] }>('/api/students/skills', {
        method: 'PUT',
        body: JSON.stringify({ skillsChecked }),
      }),
    saveInterviewNote: (questionId: string, note: string) =>
      request<{ interviewNotes: Record<string, string> }>('/api/students/interview-prep', {
        method: 'PUT',
        body: JSON.stringify({ questionId, note }),
      }),
    getQuizHistory: () =>
      request<{ results: QuizResultRecord[] }>('/api/students/quiz'),
    getResumes: () =>
      request<{ resumes: SavedResumeRecord[] }>('/api/students/resumes'),
    saveQuizResult: (payload: {
      answers: Record<string, string>;
      recommendedTrack: CareerTrackId;
      scores: Record<string, number>;
      topScore: number;
      trackSummary: string;
    }) =>
      request<{ result: QuizResultRecord; focusNext: string[] }>('/api/students/quiz', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  jobs: {
    list: (params: Record<string, string | number | undefined> = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') qs.set(k, String(v));
      });
      const query = qs.toString();
      return request<{ jobs: JobListing[]; total: number }>(`/api/jobs${query ? `?${query}` : ''}`);
    },
    toggleSave: (jobId: string) =>
      request<{ saved: boolean; savedJobIds: string[] }>(`/api/jobs/${encodeURIComponent(jobId)}`, {
        method: 'POST',
        body: JSON.stringify({ action: 'toggle-save' }),
      }),
  },

  projects: {
    list: (params: Record<string, string | number | undefined> = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') qs.set(k, String(v));
      });
      const query = qs.toString();
      return request<{ projects: (StudentProject & { upvotedByMe?: boolean })[]; total: number }>(
        `/api/projects${query ? `?${query}` : ''}`
      );
    },
    create: (payload: {
      title: string;
      tagline: string;
      description?: string;
      problemStatement?: string;
      category: StudentProject['category'];
      difficulty: StudentProject['difficulty'];
      duration?: string;
      technologies: string[];
      githubUrl?: string;
      liveDemoUrl?: string;
      authorName?: string;
      campus?: string;
    }) =>
      request<{ project: StudentProject }>('/api/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (projectId: string, payload: Record<string, unknown>) =>
      request<{ project: StudentProject }>(`/api/projects/${encodeURIComponent(projectId)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    remove: (projectId: string) =>
      request<{ deletedId: string }>(`/api/projects/${encodeURIComponent(projectId)}`, {
        method: 'DELETE',
      }),
    toggleUpvote: (projectId: string) =>
      request<{ project: StudentProject & { upvotedByMe?: boolean }; upvoted: boolean }>(
        `/api/projects/${encodeURIComponent(projectId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ action: 'upvote' }),
        }
      ),
    toggleBookmark: (projectId: string) =>
      request<{ saved: boolean; savedProjectIds: string[] }>(
        `/api/projects/${encodeURIComponent(projectId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ action: 'bookmark' }),
        }
      ),
  },

  applications: {
    list: () =>
      request<{ applications: ApplicationRecord[]; appliedJobIds: string[] }>('/api/applications'),
    apply: (jobId: string, note = '') =>
      request<{ application: ApplicationRecord }>('/api/applications', {
        method: 'POST',
        body: JSON.stringify({ jobId, note }),
      }),
    withdraw: (applicationId: string) =>
      request<{ deletedId: string }>(`/api/applications/${encodeURIComponent(applicationId)}`, {
        method: 'DELETE',
      }),
  },

  announcements: {
    list: () => request<{ announcements: AnnouncementItem[] }>('/api/announcements'),
  },

  contact: {
    submit: (payload: {
      name: string;
      email: string;
      roleType: 'student' | 'tpo' | 'recruiter';
      subject?: string;
      message: string;
    }) =>
      request<{ id: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  ai: {
    extractPdf: (fileName: string, base64Data: string) =>
      request<{ fileName: string; text: string; isScanned: boolean; pageEstimate: number }>(
        '/api/ai/extract-pdf',
        {
          method: 'POST',
          body: JSON.stringify({ fileName, base64Data }),
        }
      ),
    analyzeAts: (payload: {
      resumeText: string;
      targetRole: CareerTrackId;
      jobDescription?: string;
      fileName?: string;
    }) =>
      request<{ analysis: AtsAnalysisResult; savedResumeId: string }>(
        '/api/ai/ats-analyze',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      ),
    interviewFeedback: (payload: {
      question: string;
      companyTag: string;
      trackLabel: string;
      keySignals: string[];
      sampleOutline: string;
      userNotes: string;
    }) =>
      request<{ feedback: InterviewFeedbackResult }>('/api/ai/interview-feedback', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    careerRecommendation: (payload: {
      trackTitle: string;
      trackSummary: string;
      cgpa?: number;
      skills?: string[];
    }) =>
      request<{ advice: { mode: 'gemini' | 'heuristic'; personalizedTip: string; focusNext: string[] } }>(
        '/api/ai/career-recommendation',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      ),
  },

  admin: {
    logs: () =>
      request<
        {
          id: string;
          method: string;
          path: string;
          statusCode: number;
          durationMs: number;
          level: 'info' | 'warning' | 'error';
          actorRole: 'student' | 'admin';
          createdAt: string;
        }[]
      >('/api/admin/logs?source=app'),

    dashboard: () =>
      request<{
        metrics: {
          totalStudents: number;
          activeJobs: number;
          expiredJobs: number;
          totalApplications: number;
          totalProjects: number;
          pendingProjects: number;
          newContacts: number;
          publishedAnnouncements: number;
        };
        recentRegistrations: AuthUser[];
        recentApplications: ApplicationRecord[];
        recentContacts: ContactMessageRecord[];
      }>('/api/admin/dashboard'),

    students: (params: Record<string, string> = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request<{ students: AuthUser[] }>(`/api/admin/students${qs ? `?${qs}` : ''}`);
    },
    updateStudentStatus: (id: string, accountStatus: 'active' | 'suspended') =>
      request<{ student: AuthUser }>(`/api/admin/students/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ accountStatus }),
      }),

    jobs: () => request<{ jobs: JobListing[] }>('/api/admin/jobs'),
    createJob: (payload: Record<string, unknown>) =>
      request<{ job: JobListing }>('/api/admin/jobs', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    updateJob: (id: string, payload: Record<string, unknown>) =>
      request<{ job: JobListing }>(`/api/admin/jobs/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    deleteJob: (id: string) =>
      request<{ deletedId: string }>(`/api/admin/jobs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }),

    projects: () => request<{ projects: StudentProject[] }>('/api/admin/projects'),
    updateProject: (id: string, payload: Record<string, unknown>) =>
      request<{ project: StudentProject }>(`/api/admin/projects/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    deleteProject: (id: string) =>
      request<{ deletedId: string }>(`/api/admin/projects/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }),

    applications: (params: Record<string, string> = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request<{ applications: ApplicationRecord[] }>(
        `/api/admin/applications${qs ? `?${qs}` : ''}`
      );
    },
    updateApplicationStatus: (id: string, status: ApplicationRecord['status']) =>
      request<{ application: ApplicationRecord }>(
        `/api/admin/applications/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }
      ),

    announcements: () => request<{ announcements: AnnouncementItem[] }>('/api/admin/announcements'),
    createAnnouncement: (payload: Record<string, unknown>) =>
      request<{ announcement: AnnouncementItem }>('/api/admin/announcements', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    updateAnnouncement: (id: string, payload: Record<string, unknown>) =>
      request<{ announcement: AnnouncementItem }>(
        `/api/admin/announcements/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      ),
    deleteAnnouncement: (id: string) =>
      request<{ deletedId: string }>(`/api/admin/announcements/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }),

    contacts: () => request<{ contacts: ContactMessageRecord[] }>('/api/admin/contacts'),
    updateContact: (id: string, payload: { status?: string; adminNote?: string }) =>
      request<{ contact: ContactMessageRecord }>(`/api/admin/contacts/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    deleteContact: (id: string) =>
      request<{ deletedId: string }>(`/api/admin/contacts/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      }),

    seed: () =>
      request<{
        jobsSeeded: number;
        projectsSeeded: number;
        announcementsSeeded: number;
        adminSeeded: boolean;
      }>('/api/admin/seed', { method: 'POST' }),
  },
};
