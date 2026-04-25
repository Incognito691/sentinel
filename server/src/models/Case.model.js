import mongoose from "mongoose";

const caseSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
      index: true,
    },
    defaultEvidenceVisibility: {
      type: String,
      enum: ["private", "public_proof"],
      default: "private",
    },
  },
  {
    timestamps: true,
  },
);

caseSchema.index({ owner: 1, createdAt: -1 });

const Case = mongoose.model("Case", caseSchema);

export default Case;
