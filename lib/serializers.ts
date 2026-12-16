import type { IAnnouncement } from '../models/Announcement.ts';
import type { IApplication } from '../models/Application.ts';
import type { IContact } from '../models/Contact.ts';
import type { IJob } from '../models/Job.ts';
import type { IProject } from '../models/Project.ts';
import type { IQuizResult } from '../models/QuizResult.ts';
import type { IResume } from '../models/Resume.ts';
import type { IUser } from '../models/User.ts';

export function serializeUser(user: IUser) {
  return {
    id: String(user._id),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    accountStatus: user.accountStatus,
    college: user.college || '',
    branch: user.branch || '',
    graduationYear: user.graduationYear ?? 2026,
    cgpa: user.cgpa ?? 8.3,
    backlogs: user.backlogs ?? 0,
    bio: user.bio || '',
    skillsChecked: user.skillsChecked || [],
    savedJobIds: (user.savedJobIds || []).map((id) => String(id)),
    savedProjectIds: (user.savedProjectIds || []).map((id) => String(id)),
    interviewNotes:
      user.interviewNotes instanceof Map
        ? Object.fromEntries(user.interviewNotes.entries())
        : (user.interviewNotes as Record<string, string>) || {},
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function serializeJob(job: IJob) {
  return {
    id: String(job._id),
    slug: job.slug || String(job._id),
    company: job.companyName,
    companyInitials: job.companyInitials,
    role: job.jobTitle,
    workMode: job.workMode,
    jobType: job.jobType,
    compensation: job.compensation,
    ctcNumericLpa: job.ctcNumericLpa,
    location: job.location,
    deadline: job.deadlineLabel || 'Rolling / No expiry',
    applicationDeadline: job.applicationDeadline ? job.applicationDeadline.toISOString() : null,
    skills: job.requiredSkills || [],
    batches: job.graduationBatches || [],
    degrees: job.degrees,
    minCgpa: job.minCgpa,
    maxBacklogs: job.maxBacklogs,
    candidateType: job.candidateType,
    qualifications: job.eligibilityNotes || job.degrees,
    easyApply: job.easyApply,
    applicationUrl: job.applicationUrl || '',
    accentTone: job.accentTone,
    overview: job.description,
    responsibilities: job.responsibilities || [],
    interviewRounds: job.interviewRounds || [],
    featured: Boolean(job.featured),
    status: job.status,
    createdAt: job.createdAt,
  };
}

export function serializeProject(project: IProject, currentUserId?: string) {
  const upvotedBy = (project.upvotedBy || []).map((id) => String(id));
  return {
    id: String(project._id),
    slug: project.slug || String(project._id),
    title: project.title,
    tagline: project.tagline,
    domain: project.domain,
    category: project.category,
    difficulty: project.difficulty,
    buildTime: project.duration,
    stack: project.technologies || [],
    author: project.authorName,
    authorId: project.author ? String(project.author) : undefined,
    authorInitials: project.authorInitials,
    campus: project.campus,
    accentTone: project.accentTone,
    artworkVariant: project.artworkVariant || 'dynamic',
    summary: project.description,
    problemStatement: project.problemStatement,
    architectureHighlights: project.architectureHighlights || [],
    metrics: project.metrics || [],
    milestones: project.milestones || [],
    upvotes: project.upvotes,
    upvotedByMe: currentUserId ? upvotedBy.includes(currentUserId) : false,
    repoSlug: project.githubUrl
      ? project.githubUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, '')
      : '',
    githubUrl: project.githubUrl || '',
    liveDemoUrl: project.liveDemoUrl || '',
    featured: Boolean(project.featured),
    status: project.status,
    createdAt: project.createdAt,
  };
}

export function serializeApplication(app: IApplication) {
  const populatedJob =
    app.jobId && typeof app.jobId === 'object' && 'jobTitle' in app.jobId
      ? serializeJob(app.jobId as unknown as IJob)
      : null;
  const populatedStudent =
    app.studentId && typeof app.studentId === 'object' && 'email' in app.studentId
      ? serializeUser(app.studentId as unknown as IUser)
      : null;

  return {
    id: String(app._id),
    studentId:
      app.studentId && typeof app.studentId === 'object' && '_id' in app.studentId
        ? String((app.studentId as unknown as IUser)._id)
        : String(app.studentId),
    jobId:
      app.jobId && typeof app.jobId === 'object' && '_id' in app.jobId
        ? String((app.jobId as unknown as IJob)._id)
        : String(app.jobId),
    status: app.status,
    note: app.note || '',
    appliedAt: app.appliedAt,
    job: populatedJob,
    student: populatedStudent,
  };
}

export function serializeContact(contact: IContact) {
  return {
    id: String(contact._id),
    name: contact.name,
    email: contact.email,
    roleType: contact.roleType,
    subject: contact.subject,
    message: contact.message,
    status: contact.status,
    adminNote: contact.adminNote || '',
    createdAt: contact.createdAt,
    updatedAt: contact.updatedAt,
  };
}

export function serializeAnnouncement(ann: IAnnouncement) {
  return {
    id: String(ann._id),
    title: ann.title,
    description: ann.description,
    category: ann.category,
    published: ann.published,
    createdAt: ann.createdAt,
    updatedAt: ann.updatedAt,
  };
}

export function serializeQuizResult(quiz: IQuizResult) {
  return {
    id: String(quiz._id),
    studentId: String(quiz.studentId),
    answers: quiz.answers,
    recommendedTrack: quiz.recommendedTrack,
    scores: quiz.scores,
    topScore: quiz.topScore,
    aiAdvice: quiz.aiAdvice || '',
    createdAt: quiz.createdAt,
  };
}

export function serializeResume(resume: IResume) {
  return {
    id: String(resume._id),
    fileName: resume.fileName,
    fileUrl: resume.fileUrl,
    targetRole: resume.targetRole,
    analysisResults: resume.analysisResults,
    createdAt: resume.createdAt,
  };
}
