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
import { serializeProject } from '../lib/serializers.ts';
import {
  clampNumber,
  isValidHttpUrl,
  isValidObjectId,
  sanitizeString,
  sanitizeStringArray,
} from '../lib/validation.ts';
import { authenticateRequest } from '../middleware/authenticate.ts';
import { ProjectModel } from '../models/Project.ts';

const VALID_CATEGORIES = new Set([
  'Web Development',
  'AI & ML',
  'Full Stack',
  'FinTech',
  'HealthTech',
  'EdTech',
  'Systems',
]);

const VALID_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced']);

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

  const optionalUser = await authenticateRequest(req, res, { required: false });
  const currentUserId = optionalUser ? String(optionalUser._id) : undefined;

  // Single project route: /api/projects/:id
  if (id) {
    const project = isValidObjectId(id)
      ? await ProjectModel.findById(id)
      : await ProjectModel.findOne({ slug: id });

    if (!project) {
      sendError(res, 404, 'Project not found.', 'PROJECT_NOT_FOUND');
      return;
    }

    const isOwner = Boolean(
      optionalUser && project.author && project.author.equals(optionalUser._id as mongoose.Types.ObjectId)
    );
    if (project.status !== 'approved' && !isOwner && optionalUser?.role !== 'admin') {
      sendError(res, 404, 'Project not found.', 'PROJECT_NOT_FOUND');
      return;
    }

    if (req.method === 'GET') {
      sendSuccess(res, { project: serializeProject(project, currentUserId) });
      return;
    }

    const user = optionalUser || (await authenticateRequest(req, res, { required: true }));
    if (!user) return;

    if (req.method === 'PATCH' || req.method === 'POST') {
      const body = parseBody(req);

      if (body.action === 'upvote') {
        const userObjId = user._id as mongoose.Types.ObjectId;
        const hasUpvoted = project.upvotedBy.some((uid) => uid.equals(userObjId));
        const updated = await ProjectModel.findByIdAndUpdate(
          project._id,
          hasUpvoted
            ? { $pull: { upvotedBy: userObjId }, $inc: { upvotes: -1 } }
            : { $addToSet: { upvotedBy: userObjId }, $inc: { upvotes: 1 } },
          { new: true }
        );
        if (updated && updated.upvotes < 0) {
          updated.upvotes = 0;
          await updated.save();
        }
        sendSuccess(res, {
          project: serializeProject(updated || project, String(user._id)),
          upvoted: !hasUpvoted,
        });
        return;
      }

      if (body.action === 'bookmark') {
        const projObjId = project._id as mongoose.Types.ObjectId;
        const alreadySaved = user.savedProjectIds.some((pid) => pid.equals(projObjId));
        if (alreadySaved) {
          user.savedProjectIds = user.savedProjectIds.filter((pid) => !pid.equals(projObjId));
        } else {
          user.savedProjectIds.push(projObjId);
        }
        await user.save();
        sendSuccess(res, {
          saved: !alreadySaved,
          savedProjectIds: user.savedProjectIds.map((pid) => String(pid)),
        });
        return;
      }

      // Edit own project
      if (!project.author || (!project.author.equals(user._id as mongoose.Types.ObjectId) && user.role !== 'admin')) {
        sendError(res, 403, 'You can only edit your own submitted projects.', 'FORBIDDEN');
        return;
      }

      const title = sanitizeString(body.title, 160);
      const tagline = sanitizeString(body.tagline, 350);
      const description = sanitizeString(body.description || body.tagline, 3000);
      const githubUrl = sanitizeString(body.githubUrl, 400);
      const liveDemoUrl = sanitizeString(body.liveDemoUrl, 400);

      if (!isValidHttpUrl(githubUrl) || !isValidHttpUrl(liveDemoUrl)) {
        sendError(res, 400, 'GitHub and Live Demo URLs must start with http:// or https://.', 'VALIDATION_ERROR');
        return;
      }

      if (title) project.title = title;
      if (tagline) project.tagline = tagline;
      if (description) project.description = description;
      if (typeof body.problemStatement === 'string') {
        project.problemStatement = sanitizeString(body.problemStatement, 1500);
      }
      if (typeof body.category === 'string' && VALID_CATEGORIES.has(body.category)) {
        project.category = body.category as typeof project.category;
        project.domain = `${project.category} · Student Build`;
      }
      if (typeof body.difficulty === 'string' && VALID_DIFFICULTIES.has(body.difficulty)) {
        project.difficulty = body.difficulty as typeof project.difficulty;
      }
      if (typeof body.duration === 'string' && body.duration.trim()) {
        project.duration = sanitizeString(body.duration, 60);
      }
      if (Array.isArray(body.technologies)) {
        const techs = sanitizeStringArray(body.technologies, 12, 40);
        if (techs.length > 0) project.technologies = techs;
      }
      if (typeof body.githubUrl === 'string') project.githubUrl = githubUrl;
      if (typeof body.liveDemoUrl === 'string') project.liveDemoUrl = liveDemoUrl;
      if (typeof body.campus === 'string' && body.campus.trim()) {
        project.campus = sanitizeString(body.campus, 160);
      }

      await project.save();
      sendSuccess(res, { project: serializeProject(project, String(user._id)) }, 200, 'Project updated.');
      return;
    }

    if (req.method === 'DELETE') {
      if (!project.author || (!project.author.equals(user._id as mongoose.Types.ObjectId) && user.role !== 'admin')) {
        sendError(res, 403, 'You can only delete your own submitted projects.', 'FORBIDDEN');
        return;
      }
      await ProjectModel.deleteOne({ _id: project._id });
      sendSuccess(res, { deletedId: String(project._id) }, 200, 'Project deleted.');
      return;
    }

    methodNotAllowed(res, ['GET', 'PATCH', 'POST', 'DELETE']);
    return;
  }

  // Collection routes: /api/projects
  if (req.method === 'GET') {
    const search = sanitizeString(getQueryString(req, 'search'), 120);
    const category = getQueryString(req, 'category');
    const difficulty = getQueryString(req, 'difficulty');
    const sortBy = getQueryString(req, 'sortBy');
    const page = Math.round(clampNumber(getQueryString(req, 'page'), 1, 100, 1));
    const limit = Math.round(clampNumber(getQueryString(req, 'limit'), 1, 100, 60));

    const statusVisibility = optionalUser
      ? { $or: [{ status: 'approved' }, { author: optionalUser._id }] }
      : { status: 'approved' };

    const clauses: Record<string, unknown>[] = [statusVisibility];

    if (category && category !== 'All') clauses.push({ category });
    if (difficulty && difficulty !== 'All') clauses.push({ difficulty });
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      clauses.push({
        $or: [
          { title: regex },
          { tagline: regex },
          { domain: regex },
          { technologies: regex },
          { authorName: regex },
          { campus: regex },
        ],
      });
    }

    const filter = clauses.length === 1 ? clauses[0] : { $and: clauses };
    const sortSpec: Record<string, 1 | -1> =
      sortBy === 'upvoted' ? { upvotes: -1, createdAt: -1 } : { featured: -1, createdAt: -1 };

    const skip = (page - 1) * limit;
    const [projects, total] = await Promise.all([
      ProjectModel.find(filter).sort(sortSpec).skip(skip).limit(limit),
      ProjectModel.countDocuments(filter),
    ]);

    sendSuccess(res, {
      projects: projects.map((p) => serializeProject(p, currentUserId)),
      total,
      page,
      limit,
    });
    return;
  }

  if (req.method === 'POST') {
    const user = optionalUser || (await authenticateRequest(req, res, { required: true }));
    if (!user) return;

    const body = parseBody(req);
    const title = sanitizeString(body.title, 160);
    const tagline = sanitizeString(body.tagline, 350);
    const description = sanitizeString(body.description || body.tagline, 3000);
    const problemStatement =
      sanitizeString(body.problemStatement, 1500) ||
      'Submitted via the Career Nest Student Projects workspace.';
    const category = VALID_CATEGORIES.has(String(body.category))
      ? (body.category as 'Full Stack')
      : 'Full Stack';
    const difficulty = VALID_DIFFICULTIES.has(String(body.difficulty))
      ? (body.difficulty as 'Intermediate')
      : 'Intermediate';
    const duration = sanitizeString(body.duration, 60) || '2-3 weeks';
    const technologies = sanitizeStringArray(body.technologies, 12, 40);
    const githubUrl = sanitizeString(body.githubUrl, 400);
    const liveDemoUrl = sanitizeString(body.liveDemoUrl, 400);
    const authorName = sanitizeString(body.authorName, 120) || user.fullName;
    const campus = sanitizeString(body.campus, 160) || user.college || 'Campus Builder';

    if (!title || !tagline) {
      sendError(res, 400, 'Project title and summary tagline are required.', 'VALIDATION_ERROR');
      return;
    }
    if (!isValidHttpUrl(githubUrl) || !isValidHttpUrl(liveDemoUrl)) {
      sendError(res, 400, 'GitHub and Live Demo URLs must start with http:// or https://.', 'VALIDATION_ERROR');
      return;
    }

    const initials = authorName
      .split(/\s+/)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2) || 'ST';

    const stack = technologies.length > 0 ? technologies : ['React', 'TypeScript'];

    const created = await ProjectModel.create({
      title,
      tagline,
      description,
      problemStatement,
      category,
      domain: `${category} · Student Build`,
      difficulty,
      duration,
      technologies: stack,
      githubUrl,
      liveDemoUrl,
      author: user._id,
      authorName,
      authorInitials: initials,
      campus,
      accentTone: 'lavender',
      artworkVariant: 'dynamic',
      architectureHighlights: [
        'Clean modular architecture & documented repository setup',
        'Verified local and production build pipeline',
      ],
      metrics: [
        { label: 'Scope', value: difficulty },
        { label: 'Timeline', value: duration },
        { label: 'Stack', value: `${stack.length} tools` },
      ],
      milestones: ['Phase 1: Core Architecture', 'Phase 2: Testing & Deployment'],
      upvotes: 1,
      upvotedBy: [user._id],
      featured: false,
      status: user.role === 'admin' ? 'approved' : 'pending',
    });

    sendSuccess(
      res,
      { project: serializeProject(created, String(user._id)) },
      201,
      user.role === 'admin'
        ? 'Project published to catalog.'
        : 'Project submitted! It is visible in your workspace and awaiting admin approval for public showcase.'
    );
    return;
  }

  methodNotAllowed(res, ['GET', 'POST']);
}
