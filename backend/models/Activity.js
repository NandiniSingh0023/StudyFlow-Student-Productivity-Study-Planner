import mongoose from 'mongoose';

export const ACTIVITY_ACTIONS = [
  'AUTH_REGISTERED',
  'AUTH_LOGIN',
  'AUTH_LOGOUT',
  'TASK_CREATED',
  'TASK_UPDATED',
  'TASK_COMPLETED',
  'TASK_REOPENED',
  'TASK_DELETED',
  'SUBJECT_CREATED',
  'SUBJECT_UPDATED',
  'SUBJECT_DELETED',
  'SESSION_CREATED',
  'SESSION_UPDATED',
  'SESSION_DELETED',
  'PROFILE_UPDATED',
  'PASSWORD_UPDATED',
];

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    action: {
      type: String,
      required: [true, 'Activity action is required'],
      enum: ACTIVITY_ACTIONS,
    },
    description: {
      type: String,
      required: [true, 'Activity description is required'],
      trim: true,
      maxlength: [250, 'Description cannot exceed 250 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

activitySchema.index({ userId: 1, createdAt: -1 });

const Activity = mongoose.model('Activity', activitySchema);

export default Activity;
