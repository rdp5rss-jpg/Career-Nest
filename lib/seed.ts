import { INITIAL_PROJECTS, JOBS_LISTINGS } from '../src/data/careerData.ts';
import { hashPassword } from './auth.ts';
import { AnnouncementModel } from '../models/Announcement.ts';
import { JobModel } from '../models/Job.ts';
import { ProjectModel } from '../models/Project.ts';
import { UserModel } from '../models/User.ts';

export async function ensureSeedData(options: { includeAdmin?: boolean } = {}): Promise<{
  jobsSeeded: number;
  projectsSeeded: number;
  announcementsSeeded: number;
  adminSeeded: boolean;
}> {
  let jobsSeeded = 0;
  let projectsSeeded = 0;
  let announcementsSeeded = 0;
  let adminSeeded = false;

  const existingJobCount = await JobModel.countDocuments();
  if (existingJobCount === 0) {
    for (const j of JOBS_LISTINGS) {
      const isExpired = j.deadline.toLowerCase().includes('expired');
      await JobModel.updateOne(
        { slug: j.id },
        {
          $setOnInsert: {
            slug: j.id,
            companyName: j.company,
            companyInitials: j.companyInitials,
            jobTitle: j.role,
            description: j.overview,
            location: j.location,
            workMode: j.workMode,
            jobType: j.jobType,
            compensation: j.compensation,
            ctcNumericLpa: j.ctcNumericLpa,
            minCgpa: j.minCgpa,
            maxBacklogs: j.maxBacklogs,
            degrees: j.degrees,
            candidateType: j.candidateType || 'Freshers & Final-Year Students',
            eligibilityNotes: j.qualifications || j.degrees,
            requiredSkills: j.skills,
            graduationBatches: j.batches,
            responsibilities: j.responsibilities,
            interviewRounds: j.interviewRounds,
            deadlineLabel: j.deadline,
            applicationUrl: '',
            easyApply: j.easyApply ?? true,
            accentTone: j.accentTone,
            featured: Boolean(j.featured),
            status: isExpired ? 'expired' : 'active',
          },
        },
        { upsert: true }
      );
      jobsSeeded += 1;
    }
  }

  const existingProjectCount = await ProjectModel.countDocuments();
  if (existingProjectCount === 0) {
    for (const p of INITIAL_PROJECTS) {
      await ProjectModel.updateOne(
        { slug: p.id },
        {
          $setOnInsert: {
            slug: p.id,
            title: p.title,
            tagline: p.tagline,
            description: p.summary,
            problemStatement: p.problemStatement,
            category: p.category,
            domain: p.domain,
            difficulty: p.difficulty,
            duration: p.buildTime,
            technologies: p.stack,
            githubUrl: p.repoSlug ? `https://github.com/${p.repoSlug}` : '',
            liveDemoUrl: '',
            authorName: p.author,
            authorInitials: p.authorInitials,
            campus: p.campus,
            accentTone: p.accentTone,
            artworkVariant: p.artworkVariant,
            architectureHighlights: p.architectureHighlights,
            metrics: p.metrics,
            milestones: p.milestones,
            upvotes: p.upvotes,
            upvotedBy: [],
            featured: Boolean(p.featured),
            status: 'approved',
          },
        },
        { upsert: true }
      );
      projectsSeeded += 1;
    }
  }

  const existingAnnouncements = await AnnouncementModel.countDocuments();
  if (existingAnnouncements === 0) {
    const initialAnnouncements = [
      {
        title: 'Winter 2026 Placement & Internship Drives Open',
        description:
          'Verified remote and hybrid roles for 2025, 2026, and 2027 batches are now live. Update your CGPA in your profile to filter eligible openings.',
        category: 'Placement Drive',
        published: true,
      },
      {
        title: 'ATS Resume Analyzer Now Supports Digital PDF Parsing & JD Match',
        description:
          'Upload your PDF resume and paste a target job description to get tailored keyword gaps and bullet-point rewrites before applying.',
        category: 'Platform Update',
        published: true,
      },
    ];
    await AnnouncementModel.insertMany(initialAnnouncements);
    announcementsSeeded = initialAnnouncements.length;
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPass = (process.env.ADMIN_PASSWORD || '').trim();
  const adminName = (process.env.ADMIN_NAME || 'Career Nest Admin').trim();

  if (options.includeAdmin !== false && adminEmail && adminPass && adminPass.length >= 8) {
    const existingAdmin = await UserModel.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const passwordHash = await hashPassword(adminPass);
      await UserModel.create({
        fullName: adminName,
        email: adminEmail,
        passwordHash,
        role: 'admin',
        accountStatus: 'active',
        college: 'Career Nest Administration',
        branch: 'Placement & Career Operations',
        graduationYear: 2026,
        cgpa: 9.0,
        backlogs: 0,
      });
      adminSeeded = true;
    }
  }

  return { jobsSeeded, projectsSeeded, announcementsSeeded, adminSeeded };
}
