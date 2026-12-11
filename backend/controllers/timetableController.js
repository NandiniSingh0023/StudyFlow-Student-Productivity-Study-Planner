import StudySession, { timeStringToMinutes } from '../models/StudySession.js';
import Subject from '../models/Subject.js';
import { logActivity } from '../services/activityService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

function parseCalendarDate(value, mode = 'noon') {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    const [year, month, day] = value.slice(0, 10).split('-').map(Number);
    if (mode === 'start') return new Date(year, month - 1, day, 0, 0, 0, 0);
    if (mode === 'end') return new Date(year, month - 1, day, 23, 59, 59, 999);
    return new Date(year, month - 1, day, 12, 0, 0, 0);
  }

  const parsed = new Date(value);
  if (mode === 'start') parsed.setHours(0, 0, 0, 0);
  else if (mode === 'end') parsed.setHours(23, 59, 59, 999);
  else parsed.setHours(12, 0, 0, 0);
  return parsed;
}

async function verifySubjectOwnership(subjectId, userId) {
  const subject = await Subject.findOne({ _id: subjectId, userId }).lean();
  if (!subject) {
    throw new ApiError(404, 'Selected subject was not found');
  }
  return subject._id;
}

function assertValidTimeRange(startTime, endTime) {
  const startMins = timeStringToMinutes(startTime);
  const endMins = timeStringToMinutes(endTime);
  if (startMins === null || endMins === null || endMins <= startMins) {
    throw new ApiError(400, 'End time must be after start time');
  }
}

// @desc    List study sessions (optionally filtered by date range or subject)
// @route   GET /api/timetable
// @access  Private
export const getSessions = asyncHandler(async (req, res) => {
  const { startDate, endDate, subjectId } = req.query;
  const filter = { userId: req.user._id };

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) {
      filter.date.$gte = parseCalendarDate(startDate, 'start');
    }
    if (endDate) {
      filter.date.$lte = parseCalendarDate(endDate, 'end');
    }
  }

  if (subjectId) {
    filter.subjectId = subjectId;
  }

  const sessions = await StudySession.find(filter)
    .populate('subjectId', 'name color')
    .sort({ date: 1, startTime: 1 })
    .lean();

  res.status(200).json({
    success: true,
    count: sessions.length,
    data: { sessions },
  });
});

// @desc    Get upcoming study sessions from current date and time
// @route   GET /api/timetable/upcoming
// @access  Private
export const getUpcomingSessions = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 6));
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  const currentHHmm = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  const sessions = await StudySession.find({
    userId: req.user._id,
    $or: [
      { date: { $gt: todayEnd } },
      {
        date: { $gte: todayStart, $lte: todayEnd },
        endTime: { $gte: currentHHmm },
      },
    ],
  })
    .populate('subjectId', 'name color')
    .sort({ date: 1, startTime: 1 })
    .limit(limit)
    .lean();

  res.status(200).json({
    success: true,
    count: sessions.length,
    data: { sessions },
  });
});

// @desc    Create a new study session
// @route   POST /api/timetable
// @access  Private
export const createSession = asyncHandler(async (req, res) => {
  const { subjectId, title, date, startTime, endTime, notes } = req.body;

  await verifySubjectOwnership(subjectId, req.user._id);
  assertValidTimeRange(startTime, endTime);

  const session = await StudySession.create({
    userId: req.user._id,
    subjectId,
    title: title.trim(),
    date: parseCalendarDate(date, 'noon'),
    startTime,
    endTime,
    notes: notes ? notes.trim() : '',
  });

  await session.populate('subjectId', 'name color');

  await logActivity({
    userId: req.user._id,
    action: 'SESSION_CREATED',
    description: `Scheduled study session "${session.title}"`,
  });

  res.status(201).json({
    success: true,
    message: 'Study session scheduled successfully',
    data: { session },
  });
});

// @desc    Update a study session owned by the student
// @route   PUT /api/timetable/:id
// @access  Private
export const updateSession = asyncHandler(async (req, res) => {
  const session = await StudySession.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!session) {
    throw new ApiError(404, 'Study session not found');
  }

  const { subjectId, title, date, startTime, endTime, notes } = req.body;

  if (subjectId !== undefined) {
    await verifySubjectOwnership(subjectId, req.user._id);
    session.subjectId = subjectId;
  }
  if (title !== undefined) session.title = title.trim();
  if (date !== undefined) session.date = parseCalendarDate(date, 'noon');
  if (startTime !== undefined) session.startTime = startTime;
  if (endTime !== undefined) session.endTime = endTime;
  if (notes !== undefined) session.notes = notes.trim();

  assertValidTimeRange(session.startTime, session.endTime);

  await session.save();
  await session.populate('subjectId', 'name color');

  await logActivity({
    userId: req.user._id,
    action: 'SESSION_UPDATED',
    description: `Updated study session "${session.title}"`,
  });

  res.status(200).json({
    success: true,
    message: 'Study session updated successfully',
    data: { session },
  });
});

// @desc    Delete a study session owned by the student
// @route   DELETE /api/timetable/:id
// @access  Private
export const deleteSession = asyncHandler(async (req, res) => {
  const session = await StudySession.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!session) {
    throw new ApiError(404, 'Study session not found');
  }

  await logActivity({
    userId: req.user._id,
    action: 'SESSION_DELETED',
    description: `Removed study session "${session.title}"`,
  });

  res.status(200).json({
    success: true,
    message: 'Study session deleted successfully',
  });
});
