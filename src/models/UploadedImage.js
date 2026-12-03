import mongoose from 'mongoose';

const UploadedImageSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.UploadedImage ||
  mongoose.model('UploadedImage', UploadedImageSchema);
