import mongoose from 'mongoose';

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/;

const subjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      minlength: [2, 'Subject name must be at least 2 characters'],
      maxlength: [50, 'Subject name cannot exceed 50 characters'],
    },
    color: {
      type: String,
      required: [true, 'Subject color is required'],
      trim: true,
      default: '#2563EB',
      match: [HEX_COLOR_REGEX, 'Color must be a valid hex code (e.g., #2563EB)'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [250, 'Description cannot exceed 250 characters'],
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

subjectSchema.index({ userId: 1, name: 1 }, { unique: true });

const Subject = mongoose.model('Subject', subjectSchema);

export default Subject;
