import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { logActivity } from '../services/activityService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const PRIORITY_RANK = {
  high: 3,
  medium: 2,
  low: 1,
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function verifySubjectOwnership(subjectId, userId) {
  if (!subjectId) return null;
  const SubjectModel = mongoose.models.Subject;
  if (!SubjectModel) return subjectId;

  const subject = await SubjectModel.findOne({ _id: subjectId, userId }).lean();
  if (!subject) {
    throw new ApiError(404, 'Selected subject was not found');
  }
  return subject._id;
}

// @desc    Create a new study task
// @route   POST /api/tasks
// @access  Private
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, subjectId, priority, status, dueDate } = req.body;
  const verifiedSubjectId = await verifySubjectOwnership(subjectId, req.user._id);

  const task = await Task.create({
    userId: req.user._id,
    title: title.trim(),
    description: description ? description.trim() : '',
    subjectId: verifiedSubjectId || null,
    priority: priority || 'medium',
    status: status || 'pending',
    dueDate,
  });

  if (mongoose.models.Subject && task.subjectId) {
    await task.populate('subjectId', 'name color');
  }

  await logActivity({
    userId: req.user._id,
    action: 'TASK_CREATED',
    description: `Created task "${task.title}"`,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: { task },
  });
});

// @desc    List authenticated student's tasks with search, filters, and sorting
// @route   GET /api/tasks
// @access  Private
export const getTasks = asyncHandler(async (req, res) => {
  const {
    search = '',
    status,
    priority,
    subjectId,
    sortBy = 'dueDate',
    order = 'asc',
  } = req.query;

  const filter = { userId: req.user._id };

  if (status === 'overdue') {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    filter.status = { $ne: 'completed' };
    filter.dueDate = { $lt: startOfToday };
  } else if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  if (subjectId) {
    filter.subjectId = subjectId;
  }

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const sortDirection = order === 'desc' ? -1 : 1;
  const dbSort =
    sortBy === 'createdAt'
      ? { createdAt: sortDirection }
      : { dueDate: sortDirection, createdAt: -1 };

  const query = Task.find(filter).sort(dbSort);
  if (mongoose.models.Subject) {
    query.populate('subjectId', 'name color');
  }

  let tasks = await query.lean();

  if (sortBy === 'priority') {
    tasks = tasks.sort((a, b) => {
      const diff = (PRIORITY_RANK[a.priority] || 0) - (PRIORITY_RANK[b.priority] || 0);
      return sortDirection === -1 ? -diff : diff;
    });
  }

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: { tasks },
  });
});

// @desc    Get single task owned by authenticated student
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = asyncHandler(async (req, res) => {
  const query = Task.findOne({ _id: req.params.id, userId: req.user._id });
  if (mongoose.models.Subject) {
    query.populate('subjectId', 'name color');
  }

  const task = await query.lean();
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    success: true,
    data: { task },
  });
});

// @desc    Update task fields and status
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  const previousStatus = task.status;
  const { title, description, subjectId, priority, status, dueDate } = req.body;

  if (title !== undefined) task.title = title.trim();
  if (description !== undefined) task.description = description.trim();
  if (subjectId !== undefined) {
    task.subjectId = subjectId
      ? await verifySubjectOwnership(subjectId, req.user._id)
      : null;
  }
  if (priority !== undefined) task.priority = priority;
  if (status !== undefined) task.status = status;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();

  if (mongoose.models.Subject && task.subjectId) {
    await task.populate('subjectId', 'name color');
  }

  let action = 'TASK_UPDATED';
  let activityDesc = `Updated task "${task.title}"`;
  if (previousStatus !== 'completed' && task.status === 'completed') {
    action = 'TASK_COMPLETED';
    activityDesc = `Completed task "${task.title}"`;
  } else if (previousStatus === 'completed' && task.status !== 'completed') {
    action = 'TASK_REOPENED';
    activityDesc = `Reopened task "${task.title}"`;
  }

  await logActivity({
    userId: req.user._id,
    action,
    description: activityDesc,
  });

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: { task },
  });
});

// @desc    Toggle task completion status
// @route   PATCH /api/tasks/:id/toggle
// @access  Private
export const toggleTaskCompletion = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  const completing = task.status !== 'completed';
  task.status = completing ? 'completed' : 'pending';
  await task.save();

  if (mongoose.models.Subject && task.subjectId) {
    await task.populate('subjectId', 'name color');
  }

  await logActivity({
    userId: req.user._id,
    action: completing ? 'TASK_COMPLETED' : 'TASK_REOPENED',
    description: `${completing ? 'Completed' : 'Reopened'} task "${task.title}"`,
  });

  res.status(200).json({
    success: true,
    message: completing ? 'Task marked as completed' : 'Task marked as pending',
    data: { task },
  });
});

// @desc    Delete task owned by authenticated student
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  await logActivity({
    userId: req.user._id,
    action: 'TASK_DELETED',
    description: `Deleted task "${task.title}"`,
  });

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
});
