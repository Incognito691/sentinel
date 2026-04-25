import mongoose from "mongoose";

const evidenceSchema = new mongoose.Schema(
  {
    case: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Case",
      required: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    mimeType: {
      type: String,
      default: "",
    },
    originalSize: {
      type: Number,
      required: true,
      min: 0,
    },
    storageKey: {
      type: String,
      required: true,
      trim: true,
    },
    iv: {
      type: String,
      required: true,
      trim: true,
    },
    salt: {
      type: String,
      required: true,
      trim: true,
    },
    sha256Hash: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    visibility: {
      type: String,
      enum: ["private", "public_proof"],
      default: "private",
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

evidenceSchema.index({ case: 1, uploadedAt: -1 });

const Evidence = mongoose.model("Evidence", evidenceSchema);

export default Evidence;
