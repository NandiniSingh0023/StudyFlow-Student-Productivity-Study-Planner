import mongoose from 'mongoose';
import ApiError from './ApiError.js';

export async function verifySubjectOwnership(subjectId, userId) {
  if (!subjectId) return null;
  const SubjectModel = mongoose.models.Subject;
  if (!SubjectModel) return subjectId;

  const subject = await SubjectModel.findOne({ _id: subjectId, userId }).lean();
  if (!subject) {
    throw new ApiError(404, 'Selected subject was not found');
  }
  return subject._id;
}
