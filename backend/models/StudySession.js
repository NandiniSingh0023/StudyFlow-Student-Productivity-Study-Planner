import mongoose from 'mongoose';

const TIME_24H_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function timeStringToMinutes(timeStr) {
  if (typeof timeStr !== 'string' || !TIME_24H_REGEX.test(timeStr)) {
    return null;
  }
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

const studySessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true,
      minlength: [2, 'Session title must be at least 2 characters'],
      maxlength: [100, 'Session title cannot exceed 100 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Study date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
      match: [TIME_24H_REGEX, 'Start time must be in HH:mm (24h) format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true,
      match: [TIME_24H_REGEX, 'End time must be in HH:mm (24h) format'],
      validate: {
        validator(value) {
          const startMins = timeStringToMinutes(this.startTime);
          const endMins = timeStringToMinutes(value);
          if (startMins === null || endMins === null) return true;
          return endMins > startMins;
        },
        message: 'End time must be after start time',
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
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

studySessionSchema.index({ userId: 1, date: 1, startTime: 1 });

const StudySession = mongoose.model('StudySession', studySessionSchema);

export default StudySession;
