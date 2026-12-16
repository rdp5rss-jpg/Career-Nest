import type { VercelRequest, VercelResponse } from '@vercel/node';
import mongoose from 'mongoose';
import { connectToDatabase, DatabaseConfigError } from '../lib/mongodb.ts';
import {
  getQueryString,
  methodNotAllowed,
  parseBody,
  sendError,
  sendSuccess,
} from '../lib/response.ts';
import { ensureSeedData } from '../lib/seed.ts';
import { serializeJob } from '../lib/serializers.ts';
import { clampNumber, isValidObjectId, sanitizeString } from '../lib/validation.ts';
import { authenticateRequest } from '../middleware/authenticate.ts';
import { JobModel } from '../models/Job.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const id = getQueryString(req, 'id');

  try {
    await connectToDatabase();
    await ensureSeedData();
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      sendError(res, 503, err.message, 'DATABASE_NOT_CONFIGURED');
      return;
    }
    sendError(res, 500, 'Database connection failed.', 'DB_ERROR');
    return;
  }

  // Auto-mark jobs whose applicationDeadline has passed as expired
  await JobModel.updateMany(
    { status: 'active', applicationDeadline: { $ne: null, $lt: new Date() } },
    { $set: { status: 'expired' } }
  );

  // Single job route: /api/jobs/:id
  if (id) {
    const job = isValidObjectId(id)
      ? await JobModel.findById(id)
      : await JobModel.findOne({ slug: id });

    if (!job || job.status === 'draft') {
      sendError(res, 404, 'Job listing not found.', 'JOB_NOT_FOUND');
      return;
    }

    if (req.method === 'GET') {
      sendSuccess(res, { job: serializeJob(job) });
      return;
    }

    if (req.method === 'POST') {
      const user = await authenticateRequest(req, res, { required: true });
      if (!user) return;
      const body = parseBody(req);
      if (body.action === 'toggle-save' || !body.action) {
        const jobObjectId = job._id as mongoose.Types.ObjectId;
        const alreadySaved = user.savedJobIds.some((sid) => sid.equals(jobObjectId));
        if (alreadySaved) {
          user.savedJobIds = user.savedJobIds.filter((sid) => !sid.equals(jobObjectId));
        } else {
          user.savedJobIds.push(jobObjectId);
        }
        await user.save();
        sendSuccess(res, {
          saved: !alreadySaved,
          savedJobIds: user.savedJobIds.map((sid) => String(sid)),
        });
        return;
      }
      sendError(res, 400, 'Unsupported job action.', 'VALIDATION_ERROR');
      return;
    }

    methodNotAllowed(res, ['GET', 'POST']);
    return;
  }

  // Collection route: /api/jobs
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET']);
    return;
  }

  const search = sanitizeString(getQueryString(req, 'search'), 120);
  const workMode = getQueryString(req, 'workMode');
  const jobType = getQueryString(req, 'jobType');
  const batchStr = getQueryString(req, 'batch');
  const maxCgpaCutoff = getQueryString(req, 'maxCgpa');
  const statusParam = getQueryString(req, 'status');
  const page = Math.round(clampNumber(getQueryString(req, 'page'), 1, 100, 1));
  const limit = Math.round(clampNumber(getQueryString(req, 'limit'), 1, 100, 50));

  const filter: Record<string, unknown> = {
    status: statusParam === 'expired' ? 'expired' : { $in: ['active', 'expired'] },
  };

  if (workMode && workMode !== 'All') filter.workMode = workMode;
  if (jobType && jobType !== 'All') filter.jobType = jobType;
  if (batchStr && batchStr !== 'All') {
    const batchNum = Number(batchStr);
    if (Number.isFinite(batchNum)) filter.graduationBatches = batchNum;
  }
  if (maxCgpaCutoff) {
    const cgpaVal = Number(maxCgpaCutoff);
    if (Number.isFinite(cgpaVal)) filter.minCgpa = { $lte: cgpaVal };
  }
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { jobTitle: regex },
      { companyName: regex },
      { location: regex },
      { requiredSkills: regex },
    ];
  }

  const skip = (page - 1) * limit;
  const [jobs, total] = await Promise.all([
    JobModel.find(filter)
      .sort({ status: 1, featured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    JobModel.countDocuments(filter),
  ]);

  sendSuccess(res, {
    jobs: jobs.map(serializeJob),
    total,
    page,
    limit,
  });
}
