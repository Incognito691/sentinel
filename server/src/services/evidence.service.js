import Case from "../models/Case.model.js";
import Evidence from "../models/Evidence.model.js";
import {
  uploadEncryptedEvidence,
  createSignedEvidenceDownloadUrl,
} from "./storage.service.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function mapEvidence(evidenceDocument) {
  return {
    id: evidenceDocument._id,
    case: evidenceDocument.case,
    uploadedBy: evidenceDocument.uploadedBy,
    originalName: evidenceDocument.originalName,
    mimeType: evidenceDocument.mimeType,
    originalSize: evidenceDocument.originalSize,
    storageKey: evidenceDocument.storageKey,
    iv: evidenceDocument.iv,
    salt: evidenceDocument.salt,
    sha256Hash: evidenceDocument.sha256Hash,
    visibility: evidenceDocument.visibility,
    uploadedAt: evidenceDocument.uploadedAt,
    createdAt: evidenceDocument.createdAt,
    updatedAt: evidenceDocument.updatedAt,
  };
}

export async function createEvidence({
  caseId,
  uploadedBy,
  originalName,
  mimeType,
  originalSize,
  iv,
  salt,
  sha256Hash,
  visibility,
  fileBuffer,
}) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: uploadedBy,
    status: "active",
  });

  if (!caseDocument) {
    throw createHttpError("Case not found", 404);
  }

  const { storageKey } = await uploadEncryptedEvidence({
    fileBuffer,
    caseId,
    uploadedBy,
    mimeType,
  });

  const evidenceDocument = await Evidence.create({
    case: caseId,
    uploadedBy,
    originalName: originalName.trim(),
    mimeType: typeof mimeType === "string" ? mimeType : "",
    originalSize,
    storageKey,
    iv: iv.trim(),
    salt: salt.trim(),
    sha256Hash: sha256Hash.trim(),
    visibility: visibility === "public_proof" ? "public_proof" : "private",
  });

  return mapEvidence(evidenceDocument);
}

export async function listCaseEvidence({ caseId, ownerId }) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: ownerId,
  });

  if (!caseDocument) {
    throw createHttpError("Case not found", 404);
  }

  const evidenceList = await Evidence.find({
    case: caseId,
  }).sort({ uploadedAt: -1 });

  return evidenceList.map(mapEvidence);
}

export async function getEvidenceById({ evidenceId, caseId, ownerId }) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: ownerId,
  });

  if (!caseDocument) {
    throw createHttpError("Case not found", 404);
  }

  const evidenceDocument = await Evidence.findOne({
    _id: evidenceId,
    case: caseId,
  });

  if (!evidenceDocument) {
    throw createHttpError("Evidence not found", 404);
  }

  return mapEvidence(evidenceDocument);
}

export async function getEvidenceDownloadUrl({ evidenceId, caseId, ownerId }) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: ownerId,
  });

  if (!caseDocument) {
    throw createHttpError("Case not found", 404);
  }

  const evidenceDocument = await Evidence.findOne({
    _id: evidenceId,
    case: caseId,
  });

  if (!evidenceDocument) {
    throw createHttpError("Evidence not found", 404);
  }

  const signedUrl = await createSignedEvidenceDownloadUrl(
    evidenceDocument.storageKey,
  );

  return { signedUrl };
}

export async function verifyEvidenceHash({ evidenceId, caseId, ownerId, submittedHash }) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: ownerId,
  });

  if (!caseDocument) {
    throw createHttpError("Case not found", 404);
  }

  const evidenceDocument = await Evidence.findOne({
    _id: evidenceId,
    case: caseId,
  });

  if (!evidenceDocument) {
    throw createHttpError("Evidence not found", 404);
  }

  const isValid = evidenceDocument.sha256Hash === submittedHash.trim().toLowerCase();

  return { isValid };
}

export async function toggleEvidenceVisibility({ evidenceId, caseId, ownerId, visibility }) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: ownerId,
  });

  if (!caseDocument) {
    throw createHttpError("Case not found", 404);
  }

  const evidenceDocument = await Evidence.findOne({
    _id: evidenceId,
    case: caseId,
  });

  if (!evidenceDocument) {
    throw createHttpError("Evidence not found", 404);
  }

  evidenceDocument.visibility = visibility;
  await evidenceDocument.save();

  return mapEvidence(evidenceDocument);
}
