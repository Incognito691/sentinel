import crypto from "crypto";

import Certificate from "../models/Certificate.model.js";
import Evidence from "../models/Evidence.model.js";
import Case from "../models/Case.model.js";
import { env } from "../config/env.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function computeSignature(certId, sha256Hash, issuedAt) {
  const payload = `${certId}.${sha256Hash}.${issuedAt}`;
  return crypto
    .createHmac("sha256", env.CERT_HMAC_SECRET)
    .update(payload)
    .digest("hex");
}

export async function generateCertificate({ evidenceId, caseId, userId }) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: userId,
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

  const existingCertificate = await Certificate.findOne({
    evidence: evidenceId,
  });

  if (existingCertificate) {
    return mapCertificate(existingCertificate);
  }

  const certId = crypto.randomUUID();
  const sha256Hash = evidenceDocument.sha256Hash;
  const issuedAt = new Date();
  const signature = computeSignature(certId, sha256Hash, issuedAt.toISOString());

  const certificateDocument = await Certificate.create({
    evidence: evidenceId,
    case: caseId,
    issuedTo: userId,
    sha256Hash,
    certId,
    issuedAt,
    signature,
  });

  return mapCertificate(certificateDocument);
}

export async function verifyCertificateById(certId) {
  const certificateDocument = await Certificate.findOne({ certId })
    .populate("evidence", "originalName mimeType originalSize")
    .populate("case", "title description")
    .populate("issuedTo", "username");

  if (!certificateDocument) {
    throw createHttpError("Certificate not found", 404);
  }

  const expectedSignature = computeSignature(
    certificateDocument.certId,
    certificateDocument.sha256Hash,
    certificateDocument.issuedAt.toISOString(),
  );

  const isValid = certificateDocument.signature === expectedSignature;

  return {
    certId: certificateDocument.certId,
    sha256Hash: certificateDocument.sha256Hash,
    issuedAt: certificateDocument.issuedAt.toISOString(),
    signature: certificateDocument.signature,
    verificationStatus: isValid ? "valid" : "invalid",
    originalName: certificateDocument.evidence?.originalName,
    caseTitle: certificateDocument.case?.title,
    issuedToUsername: certificateDocument.issuedTo?.username,
  };
}

function mapCertificate(doc) {
  return {
    id: doc._id,
    certId: doc.certId,
    sha256Hash: doc.sha256Hash,
    issuedAt: doc.issuedAt.toISOString(),
    signature: doc.signature,
    evidence: doc.evidence,
    case: doc.case,
  };
}
