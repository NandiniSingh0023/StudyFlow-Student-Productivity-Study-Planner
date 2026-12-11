import StudySession from '../models/StudySession.js';
import Subject from '../models/Subject.js';
import Task from '../models/Task.js';
import { logActivity } from '../services/activityService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function ensureUniqueSubjectName(userId, name, excludeId = null) {
  const query = {
    userId,
    name: new RegExp(`^${escapeRegex(name.trim())}$`, 'i'),
  };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  const existing = await Subject.findOne(query).lean();
  if (existing) {
    throw new ApiError(409, 'A subject with this name already exists');
  }
}

// @desc    List student's subjects with task completion statistics
// @route   GET /api/subjects
// @access  Private
export const getSubjects = asyncHandler(async (req, res) => {
  const [subjects, taskStats] = await Promise.all([
    Subject.find({ userId: req.user._id }).sort({ name: 1 }).lean(),
    Task.aggregate([
      {
        $match: {
          userId: req.user._id,
          subjectId: { $ne: null },
        },
      },
      {
        $group: {
          _id: '$subjectId',
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const statsMap = new Map(
    taskStats.map((item) => [String(item._id), item])
  );

  const enriched = subjects.map((subject) => {
    const counts = statsMap.get(String(subject._id)) || {
      totalTasks: 0,
      completedTasks: 0,
    };
    const pendingTasks = counts.totalTasks - counts.completedTasks;
    const completionPercentage =
      counts.totalTasks > 0
        ? Math.round((counts.completedTasks / counts.totalTasks) * 100)
        : 0;

    return {
      ...subject,
      stats: {
        totalTasks: counts.totalTasks,
        completedTasks: counts.completedTasks,
        pendingTasks,
        completionPercentage,
      },
    };
  });

  res.status(200).json({
    success: true,
    count: enriched.length,
    data: { subjects: enriched },
  });
});

// @desc    Create a new subject
// @route   POST /api/subjects
// @access  Private
export const createSubject = asyncHandler(async (req, res) => {
  const { name, color, description } = req.body;
  const trimmedName = name.trim();

  await ensureUniqueSubjectName(req.user._id, trimmedName);

  const subject = await Subject.create({
    userId: req.user._id,
    name: trimmedName,
    color: color ? color.trim().toUpperCase() : '#2563EB',
    description: description ? description.trim() : '',
  });

  await logActivity({
    userId: req.user._id,
    action: 'SUBJECT_CREATED',
    description: `Added subject "${subject.name}"`,
  });

  res.status(201).json({
    success: true,
    message: 'Subject created successfully',
    data: {
      subject: {
        ...subject.toJSON(),
        stats: {
          totalTasks: 0,
          completedTasks: 0,
          pendingTasks: 0,
          completionPercentage: 0,
        },
      },
    },
  });
});

// @desc    Update a subject owned by the student
// @route   PUT /api/subjects/:id
// @access  Private
export const updateSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!subject) {
    throw new ApiError(404, 'Subject not found');
  }

  const { name, color, description } = req.body;

  if (name !== undefined) {
    const trimmedName = name.trim();
    await ensureUniqueSubjectName(req.user._id, trimmedName, subject._id);
    subject.name = trimmedName;
  }
  if (color !== undefined) {
    subject.color = color.trim().toUpperCase();
  }
  if (description !== undefined) {
    subject.description = description.trim();
  }

  await subject.save();

  await logActivity({
    userId: req.user._id,
    action: 'SUBJECT_UPDATED',
    description: `Updated subject "${subject.name}"`,
  });

  res.status(200).json({
    success: true,
    message: 'Subject updated successfully',
    data: { subject: subject.toJSON() },
  });
});

// @desc    Delete a subject and unlink its tasks
// @route   DELETE /api/subjects/:id
// @access  Private
export const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!subject) {
    throw new ApiError(404, 'Subject not found');
  }

  await Promise.all([
    Task.updateMany(
      { userId: req.user._id, subjectId: subject._id },
      { $set: { subjectId: null } }
    ),
    StudySession.deleteMany({ userId: req.user._id, subjectId: subject._id }),
  ]);

  await logActivity({
    userId: req.user._id,
    action: 'SUBJECT_DELETED',
    description: `Deleted subject "${subject.name}"`,
  });

  res.status(200).json({
    success: true,
    message: 'Subject deleted successfully',
  });
});
