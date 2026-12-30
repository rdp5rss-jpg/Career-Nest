import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSeedData } from '../../lib/seed.ts';
import { handleAdminLogs } from '../../lib/adminLogs.ts';
import {
  getQueryString,
  methodNotAllowed,
  parseBody,
  sendError,
  sendSuccess,
} from '../../lib/response.ts';
import {
  serializeAnnouncement,
  serializeApplication,
  serializeContact,
  serializeJob,
  serializeProject,
  serializeUser,
} from '../../lib/serializers.ts';
import {
  clampNumber,
  isValidHttpUrl,
  isValidObjectId,
  sanitizeString,
  sanitizeStringArray,
} from '../../lib/validation.ts';
import { authorizeAdmin } from '../../middleware/authorizeAdmin.ts';
import { AnnouncementModel } from '../../models/Announcement.ts';
import { ApplicationModel } from '../../models/Application.ts';
import { ContactModel } from '../../models/Contact.ts';
import { JobModel } from '../../models/Job.ts';
import { ProjectModel } from '../../models/Project.ts';
import { UserModel } from '../../models/User.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const resource = getQueryString(req, 'resource');
  if (resource === 'logs') {
    await handleAdminLogs(req, res);
    return;
  }

  const admin = await authorizeAdmin(req, res);
  if (!admin) return;

  const id = getQueryString(req, 'id');

  if (resource === 'dashboard') {
    if (req.method !== 'GET') {
      methodNotAllowed(res, ['GET']);
      return;
    }

    await ensureSeedData();
    const [
      totalStudents,
      activeJobs,
      expiredJobs,
      totalApplications,
      totalProjects,
      pendingProjects,
      newContacts,
      publishedAnnouncements,
      recentRegistrations,
      recentApplications,
      recentContacts,
    ] = await Promise.all([
      UserModel.countDocuments({ role: 'student' }),
      JobModel.countDocuments({ status: 'active' }),
      JobModel.countDocuments({ status: 'expired' }),
      ApplicationModel.countDocuments(),
      ProjectModel.countDocuments(),
      ProjectModel.countDocuments({ status: 'pending' }),
      ContactModel.countDocuments({ status: 'new' }),
      AnnouncementModel.countDocuments({ published: true }),
      UserModel.find({ role: 'student' }).sort({ createdAt: -1 }).limit(5),
      ApplicationModel.find()
        .populate('studentId')
        .populate('jobId')
        .sort({ appliedAt: -1 })
        .limit(6),
      ContactModel.find().sort({ createdAt: -1 }).limit(5),
    ]);

    sendSuccess(res, {
      metrics: {
        totalStudents,
        activeJobs,
        expiredJobs,
        totalApplications,
        totalProjects,
        pendingProjects,
        newContacts,
        publishedAnnouncements,
      },
      recentRegistrations: recentRegistrations.map(serializeUser),
      recentApplications: recentApplications.map(serializeApplication),
      recentContacts: recentContacts.map(serializeContact),
    });
    return;
  }

  if (resource === 'students') {
    if (req.method === 'GET') {
      const search = sanitizeString(getQueryString(req, 'search'), 120);
      const college = sanitizeString(getQueryString(req, 'college'), 120);
      const branch = sanitizeString(getQueryString(req, 'branch'), 120);
      const batch = getQueryString(req, 'batch');
      const filter: Record<string, unknown> = { role: 'student' };

      if (college) filter.college = new RegExp(college.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      if (branch) filter.branch = new RegExp(branch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      if (batch && batch !== 'All') {
        const yr = Number(batch);
        if (Number.isFinite(yr)) filter.graduationYear = yr;
      }
      if (search) {
        const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ fullName: regex }, { email: regex }, { college: regex }, { branch: regex }];
      }

      const students = await UserModel.find(filter).sort({ createdAt: -1 }).limit(200);
      sendSuccess(res, { students: students.map(serializeUser) });
      return;
    }

    if (req.method === 'PATCH') {
      const body = parseBody(req);
      const targetId = id || sanitizeString(body.id, 60);
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid student ID is required.', 'VALIDATION_ERROR');
        return;
      }
      const student = await UserModel.findOne({ _id: targetId, role: 'student' });
      if (!student) {
        sendError(res, 404, 'Student not found.', 'NOT_FOUND');
        return;
      }
      if (body.accountStatus === 'active' || body.accountStatus === 'suspended') {
        student.accountStatus = body.accountStatus;
      }
      await student.save();
      sendSuccess(res, { student: serializeUser(student) }, 200, 'Student status updated.');
      return;
    }

    methodNotAllowed(res, ['GET', 'PATCH']);
    return;
  }

  if (resource === 'jobs') {
    if (req.method === 'GET') {
      const jobs = await JobModel.find().sort({ createdAt: -1 });
      sendSuccess(res, { jobs: jobs.map(serializeJob) });
      return;
    }

    if (req.method === 'POST') {
      const body = parseBody(req);
      const companyName = sanitizeString(body.company, 140);
      const jobTitle = sanitizeString(body.role, 160);
      const description = sanitizeString(body.overview, 4000);
      const location = sanitizeString(body.location, 140) || 'PAN India';
      const compensation = sanitizeString(body.compensation, 80) || 'Competitive';
      const applicationUrl = sanitizeString(body.applicationUrl, 400);

      if (!companyName || !jobTitle || !description) {
        sendError(res, 400, 'Company name, role title, and description are required.', 'VALIDATION_ERROR');
        return;
      }
      if (!isValidHttpUrl(applicationUrl)) {
        sendError(res, 400, 'Application URL must be a valid http/https URL.', 'VALIDATION_ERROR');
        return;
      }

      const initials =
        sanitizeString(body.companyInitials, 4) ||
        companyName
          .split(/\s+/)
          .map((w) => w[0]?.toUpperCase() || '')
          .join('')
          .slice(0, 2) ||
        'CN';

      const created = await JobModel.create({
        companyName,
        companyInitials: initials,
        jobTitle,
        description,
        location,
        workMode:
          body.workMode === 'Hybrid' || body.workMode === 'On-site' ? body.workMode : 'Remote',
        jobType:
          body.jobType === 'Internship' || body.jobType === 'Contract'
            ? body.jobType
            : 'Full-time',
        compensation,
        ctcNumericLpa: clampNumber(body.ctcNumericLpa, 0, 200, 6),
        minCgpa: clampNumber(body.minCgpa, 0, 10, 6.5),
        maxBacklogs: Math.round(clampNumber(body.maxBacklogs, 0, 20, 0)),
        degrees: sanitizeString(body.degrees, 200) || 'B.Tech, B.E., MCA',
        candidateType: sanitizeString(body.candidateType, 160) || 'Freshers & Final-Year Students',
        eligibilityNotes: sanitizeString(body.qualifications || body.degrees, 500),
        requiredSkills: sanitizeStringArray(body.skills, 20, 40),
        graduationBatches: Array.isArray(body.batches)
          ? body.batches.map(Number).filter((n) => Number.isFinite(n))
          : [2025, 2026, 2027],
        responsibilities: sanitizeStringArray(body.responsibilities, 12, 240),
        interviewRounds: sanitizeStringArray(body.interviewRounds, 8, 200),
        applicationDeadline: body.applicationDeadline ? new Date(String(body.applicationDeadline)) : null,
        deadlineLabel: sanitizeString(body.deadline, 100) || 'Rolling / No expiry',
        applicationUrl,
        easyApply: body.easyApply !== false,
        accentTone:
          body.accentTone === 'mint' || body.accentTone === 'sky' || body.accentTone === 'rose'
            ? body.accentTone
            : 'lavender',
        featured: Boolean(body.featured),
        status:
          body.status === 'draft' || body.status === 'expired' ? body.status : 'active',
        createdBy: admin._id,
      });

      sendSuccess(res, { job: serializeJob(created) }, 201, 'Job created.');
      return;
    }

    if (req.method === 'PATCH') {
      const body = parseBody(req);
      const targetId = id || sanitizeString(body.id, 60);
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid job ID is required.', 'VALIDATION_ERROR');
        return;
      }
      const job = await JobModel.findById(targetId);
      if (!job) {
        sendError(res, 404, 'Job not found.', 'NOT_FOUND');
        return;
      }

      if (typeof body.company === 'string' && body.company.trim()) {
        job.companyName = sanitizeString(body.company, 140);
      }
      if (typeof body.role === 'string' && body.role.trim()) {
        job.jobTitle = sanitizeString(body.role, 160);
      }
      if (typeof body.overview === 'string' && body.overview.trim()) {
        job.description = sanitizeString(body.overview, 4000);
      }
      if (typeof body.location === 'string') job.location = sanitizeString(body.location, 140);
      if (typeof body.compensation === 'string') {
        job.compensation = sanitizeString(body.compensation, 80);
      }
      if (body.workMode === 'Remote' || body.workMode === 'Hybrid' || body.workMode === 'On-site') {
        job.workMode = body.workMode;
      }
      if (body.jobType === 'Internship' || body.jobType === 'Full-time' || body.jobType === 'Contract') {
        job.jobType = body.jobType;
      }
      if (body.status === 'active' || body.status === 'expired' || body.status === 'draft') {
        job.status = body.status;
      }
      if (body.minCgpa !== undefined) job.minCgpa = clampNumber(body.minCgpa, 0, 10, job.minCgpa);
      if (body.maxBacklogs !== undefined) {
        job.maxBacklogs = Math.round(clampNumber(body.maxBacklogs, 0, 20, job.maxBacklogs));
      }
      if (typeof body.deadline === 'string') job.deadlineLabel = sanitizeString(body.deadline, 100);
      if (body.applicationDeadline !== undefined) {
        job.applicationDeadline = body.applicationDeadline ? new Date(String(body.applicationDeadline)) : null;
      }
      if (typeof body.featured === 'boolean') job.featured = body.featured;
      if (Array.isArray(body.skills)) job.requiredSkills = sanitizeStringArray(body.skills, 20, 40);
      if (Array.isArray(body.batches)) {
        job.graduationBatches = body.batches.map(Number).filter((n) => Number.isFinite(n));
      }

      await job.save();
      sendSuccess(res, { job: serializeJob(job) }, 200, 'Job updated.');
      return;
    }

    if (req.method === 'DELETE') {
      const targetId = id || getQueryString(req, 'jobId');
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid job ID is required.', 'VALIDATION_ERROR');
        return;
      }
      await Promise.all([
        JobModel.deleteOne({ _id: targetId }),
        ApplicationModel.deleteMany({ jobId: targetId }),
      ]);
      sendSuccess(res, { deletedId: targetId }, 200, 'Job deleted.');
      return;
    }

    methodNotAllowed(res, ['GET', 'POST', 'PATCH', 'DELETE']);
    return;
  }

  if (resource === 'projects') {
    if (req.method === 'GET') {
      const projects = await ProjectModel.find().sort({ createdAt: -1 });
      sendSuccess(res, { projects: projects.map((p) => serializeProject(p)) });
      return;
    }

    if (req.method === 'PATCH') {
      const body = parseBody(req);
      const targetId = id || sanitizeString(body.id, 60);
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid project ID is required.', 'VALIDATION_ERROR');
        return;
      }
      const project = await ProjectModel.findById(targetId);
      if (!project) {
        sendError(res, 404, 'Project not found.', 'NOT_FOUND');
        return;
      }
      if (body.status === 'pending' || body.status === 'approved' || body.status === 'rejected') {
        project.status = body.status;
      }
      if (typeof body.featured === 'boolean') {
        project.featured = body.featured;
      }
      await project.save();
      sendSuccess(res, { project: serializeProject(project) }, 200, 'Project updated.');
      return;
    }

    if (req.method === 'DELETE') {
      const targetId = id || getQueryString(req, 'projectId');
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid project ID is required.', 'VALIDATION_ERROR');
        return;
      }
      await ProjectModel.deleteOne({ _id: targetId });
      sendSuccess(res, { deletedId: targetId }, 200, 'Project deleted.');
      return;
    }

    methodNotAllowed(res, ['GET', 'PATCH', 'DELETE']);
    return;
  }

  if (resource === 'applications') {
    if (req.method === 'GET') {
      const jobId = getQueryString(req, 'jobId');
      const status = getQueryString(req, 'status');
      const filter: Record<string, unknown> = {};
      if (jobId && isValidObjectId(jobId)) filter.jobId = jobId;
      if (status && status !== 'all') filter.status = status;

      const apps = await ApplicationModel.find(filter)
        .populate('studentId')
        .populate('jobId')
        .sort({ appliedAt: -1 })
        .limit(300);

      sendSuccess(res, { applications: apps.map(serializeApplication) });
      return;
    }

    if (req.method === 'PATCH') {
      const body = parseBody(req);
      const targetId = id || sanitizeString(body.id, 60);
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid application ID is required.', 'VALIDATION_ERROR');
        return;
      }
      const validStatuses = new Set(['applied', 'shortlisted', 'interviewing', 'rejected', 'offered']);
      if (!validStatuses.has(String(body.status))) {
        sendError(res, 400, 'Invalid application status.', 'VALIDATION_ERROR');
        return;
      }
      const updated = await ApplicationModel.findByIdAndUpdate(
        targetId,
        { $set: { status: body.status } },
        { new: true }
      )
        .populate('studentId')
        .populate('jobId');

      if (!updated) {
        sendError(res, 404, 'Application not found.', 'NOT_FOUND');
        return;
      }
      sendSuccess(res, { application: serializeApplication(updated) }, 200, 'Application status updated.');
      return;
    }

    methodNotAllowed(res, ['GET', 'PATCH']);
    return;
  }

  if (resource === 'announcements') {
    if (req.method === 'GET') {
      const items = await AnnouncementModel.find().sort({ createdAt: -1 });
      sendSuccess(res, { announcements: items.map(serializeAnnouncement) });
      return;
    }

    if (req.method === 'POST') {
      const body = parseBody(req);
      const title = sanitizeString(body.title, 180);
      const description = sanitizeString(body.description, 2000);
      const validCats = new Set(['Placement Drive', 'Workshop', 'Platform Update', 'Deadline Alert']);
      const category = validCats.has(String(body.category))
        ? (body.category as 'Placement Drive')
        : 'Placement Drive';

      if (!title || !description) {
        sendError(res, 400, 'Title and description are required.', 'VALIDATION_ERROR');
        return;
      }
      const created = await AnnouncementModel.create({
        title,
        description,
        category,
        published: body.published !== false,
        createdBy: admin._id,
      });
      sendSuccess(res, { announcement: serializeAnnouncement(created) }, 201, 'Announcement created.');
      return;
    }

    if (req.method === 'PATCH') {
      const body = parseBody(req);
      const targetId = id || sanitizeString(body.id, 60);
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid announcement ID is required.', 'VALIDATION_ERROR');
        return;
      }
      const ann = await AnnouncementModel.findById(targetId);
      if (!ann) {
        sendError(res, 404, 'Announcement not found.', 'NOT_FOUND');
        return;
      }
      if (typeof body.title === 'string' && body.title.trim()) ann.title = sanitizeString(body.title, 180);
      if (typeof body.description === 'string' && body.description.trim()) {
        ann.description = sanitizeString(body.description, 2000);
      }
      if (typeof body.published === 'boolean') ann.published = body.published;
      if (typeof body.category === 'string') ann.category = body.category as typeof ann.category;
      await ann.save();
      sendSuccess(res, { announcement: serializeAnnouncement(ann) }, 200, 'Announcement updated.');
      return;
    }

    if (req.method === 'DELETE') {
      const targetId = id || getQueryString(req, 'announcementId');
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid announcement ID is required.', 'VALIDATION_ERROR');
        return;
      }
      await AnnouncementModel.deleteOne({ _id: targetId });
      sendSuccess(res, { deletedId: targetId }, 200, 'Announcement deleted.');
      return;
    }

    methodNotAllowed(res, ['GET', 'POST', 'PATCH', 'DELETE']);
    return;
  }

  if (resource === 'contacts') {
    if (req.method === 'GET') {
      const contacts = await ContactModel.find().sort({ createdAt: -1 });
      sendSuccess(res, { contacts: contacts.map(serializeContact) });
      return;
    }

    if (req.method === 'PATCH') {
      const body = parseBody(req);
      const targetId = id || sanitizeString(body.id, 60);
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid contact ID is required.', 'VALIDATION_ERROR');
        return;
      }
      const contact = await ContactModel.findById(targetId);
      if (!contact) {
        sendError(res, 404, 'Contact inquiry not found.', 'NOT_FOUND');
        return;
      }
      if (body.status === 'new' || body.status === 'in_review' || body.status === 'resolved') {
        contact.status = body.status;
      }
      if (typeof body.adminNote === 'string') {
        contact.adminNote = sanitizeString(body.adminNote, 1000);
      }
      await contact.save();
      sendSuccess(res, { contact: serializeContact(contact) }, 200, 'Contact inquiry updated.');
      return;
    }

    if (req.method === 'DELETE') {
      const targetId = id || getQueryString(req, 'contactId');
      if (!isValidObjectId(targetId)) {
        sendError(res, 400, 'Valid contact ID is required.', 'VALIDATION_ERROR');
        return;
      }
      await ContactModel.deleteOne({ _id: targetId });
      sendSuccess(res, { deletedId: targetId }, 200, 'Contact inquiry deleted.');
      return;
    }

    methodNotAllowed(res, ['GET', 'PATCH', 'DELETE']);
    return;
  }

  if (resource === 'seed') {
    if (req.method !== 'POST') {
      methodNotAllowed(res, ['POST']);
      return;
    }
    const result = await ensureSeedData();
    sendSuccess(res, result, 200, 'Seed check complete.');
    return;
  }

  sendError(res, 404, `Unknown admin resource: ${resource}`, 'NOT_FOUND');
}
