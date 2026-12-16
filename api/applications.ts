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
import { serializeApplication } from '../lib/serializers.ts';
import { isValidObjectId, sanitizeString } from '../lib/validation.ts';
import { authenticateRequest } from '../middleware/authenticate.ts';
import { ApplicationModel } from '../models/Application.ts';
import { JobModel } from '../models/Job.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = await authenticateRequest(req, res, { required: true });
  if (!user) return;

  const id = getQueryString(req, 'id');

  try {
    await connectToDatabase();
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      sendError(res, 503, err.message, 'DATABASE_NOT_CONFIGURED');
      return;
    }
    sendError(res, 500, 'Database connection failed.', 'DB_ERROR');
    return;
  }

  // Single application route: /api/applications/:id
  if (id) {
    if (!isValidObjectId(id)) {
      sendError(res, 400, 'Invalid application ID.', 'VALIDATION_ERROR');
      return;
    }
    const appDoc = await ApplicationModel.findById(id).populate('jobId');
    if (!appDoc) {
      sendError(res, 404, 'Application not found.', 'NOT_FOUND');
      return;
    }
    if (!appDoc.studentId.equals(user._id as mongoose.Types.ObjectId) && user.role !== 'admin') {
      sendError(res, 403, 'Not authorized to access this application.', 'FORBIDDEN');
      return;
    }

    if (req.method === 'GET') {
      sendSuccess(res, { application: serializeApplication(appDoc) });
      return;
    }

    if (req.method === 'DELETE') {
      await ApplicationModel.deleteOne({ _id: appDoc._id });
      sendSuccess(res, { deletedId: String(appDoc._id) }, 200, 'Application withdrawn.');
      return;
    }

    methodNotAllowed(res, ['GET', 'DELETE']);
    return;
  }

  // Collection routes: /api/applications
  if (req.method === 'GET') {
    const apps = await ApplicationModel.find({ studentId: user._id })
      .populate('jobId')
      .sort({ appliedAt: -1 });
    sendSuccess(res, {
      applications: apps.map(serializeApplication),
      appliedJobIds: apps.map((a) =>
        a.jobId && typeof a.jobId === 'object' && '_id' in a.jobId
          ? String((a.jobId as { _id: unknown })._id)
          : String(a.jobId)
      ),
    });
    return;
  }

  if (req.method === 'POST') {
    const body = parseBody(req);
    const jobIdParam = sanitizeString(body.jobId, 80);
    const note = sanitizeString(body.note, 600);

    if (!jobIdParam) {
      sendError(res, 400, 'jobId is required.', 'VALIDATION_ERROR');
      return;
    }

    const job = isValidObjectId(jobIdParam)
      ? await JobModel.findById(jobIdParam)
      : await JobModel.findOne({ slug: jobIdParam });

    if (!job || job.status === 'draft') {
      sendError(res, 404, 'Job opening not found.', 'JOB_NOT_FOUND');
      return;
    }

    const isDeadlinePassed =
      job.applicationDeadline && job.applicationDeadline.getTime() < Date.now();
    if (job.status === 'expired' || isDeadlinePassed) {
      if (job.status !== 'expired' && isDeadlinePassed) {
        job.status = 'expired';
        await job.save();
      }
      sendError(
        res,
        400,
        'Applications are closed because this job listing has expired.',
        'JOB_EXPIRED'
      );
      return;
    }

    const existing = await ApplicationModel.findOne({
      studentId: user._id,
      jobId: job._id,
    });
    if (existing) {
      sendError(res, 409, 'You have already applied to this role.', 'ALREADY_APPLIED');
      return;
    }

    const created = await ApplicationModel.create({
      studentId: user._id,
      jobId: job._id,
      status: 'applied',
      note,
    });
    const populated = await ApplicationModel.findById(created._id).populate('jobId');
    sendSuccess(
      res,
      { application: serializeApplication(populated || created) },
      201,
      'Application submitted.'
    );
    return;
  }

  methodNotAllowed(res, ['GET', 'POST']);
}
