import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['general', 'list-hotel'],
      default: 'list-hotel',
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    propertyName: { type: String, default: '', trim: true },
    region: { type: String, default: 'Bankura Town', trim: true },
    message: { type: String, required: true, trim: true, maxlength: 1500 },
    status: { type: String, enum: ['new', 'reviewed'], default: 'new' },
  },
  { timestamps: true }
);

export default mongoose.model('Inquiry', inquirySchema);
