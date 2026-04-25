import {
  createEvidence,
  listCaseEvidence,
  getEvidenceDownloadUrl,
  verifyEvidenceHash,
  toggleEvidenceVisibility,
} from "../services/evidence.service.js";

function validateCreateEvidenceRequest(req) {
  const { file, body, params } = req;

  if (!params.id) {
    const error = new Error("Case id is required");
    error.statusCode = 400;
    throw error;
  }

  if (!file) {
    const error = new Error("Encrypted file is required");
    error.statusCode = 400;
    throw error;
  }

  const { originalName, originalSize, iv, salt, sha256Hash, visibility } = body;

  if (!originalName || typeof originalName !== "string") {
    const error = new Error("Original name is required");
    error.statusCode = 400;
    throw error;
  }

  if (!originalSize || Number.isNaN(Number(originalSize))) {
    const error = new Error("Original size is required");
    error.statusCode = 400;
    throw error;
  }

  if (!iv || typeof iv !== "string") {
    const error = new Error("IV is required");
    error.statusCode = 400;
    throw error;
  }

  if (!salt || typeof salt !== "string") {
    const error = new Error("Salt is required");
    error.statusCode = 400;
    throw error;
  }

  if (!sha256Hash || typeof sha256Hash !== "string") {
    const error = new Error("SHA-256 hash is required");
    error.statusCode = 400;
    throw error;
  }

  if (visibility && !["private", "public_proof"].includes(visibility)) {
    const error = new Error("Invalid visibility");
    error.statusCode = 400;
    throw error;
  }
}

export async function uploadEvidenceController(req, res, next) {
  try {
    validateCreateEvidenceRequest(req);

    const evidence = await createEvidence({
      caseId: req.params.id,
      uploadedBy: req.user.id,
      originalName: req.body.originalName,
      mimeType: req.body.mimeType || req.file.mimetype,
      originalSize: Number(req.body.originalSize),
      iv: req.body.iv,
      salt: req.body.salt,
      sha256Hash: req.body.sha256Hash,
      visibility: req.body.visibility,
      fileBuffer: req.file.buffer,
    });

    return res.status(201).json({
      success: true,
      message: "Evidence uploaded successfully",
      data: {
        evidence,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listEvidenceController(req, res, next) {
  try {
    const evidence = await listCaseEvidence({
      caseId: req.params.id,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Evidence fetched successfully",
      data: {
        evidence,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function downloadEvidenceController(req, res, next) {
  try {
    const { signedUrl } = await getEvidenceDownloadUrl({
      evidenceId: req.params.eid,
      caseId: req.params.id,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Download URL generated",
      data: {
        downloadUrl: signedUrl,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyEvidenceController(req, res, next) {
  try {
    const { hash } = req.body;

    if (!hash || typeof hash !== "string") {
      const error = new Error("Hash is required");
      error.statusCode = 400;
      throw error;
    }

    const result = await verifyEvidenceHash({
      evidenceId: req.params.eid,
      caseId: req.params.id,
      ownerId: req.user.id,
      submittedHash: hash,
    });

    return res.status(200).json({
      success: true,
      message: result.isValid ? "Hash matches" : "Hash does not match",
      data: {
        isValid: result.isValid,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function toggleVisibilityController(req, res, next) {
  try {
    const { visibility } = req.body;

    if (!visibility || !["private", "public_proof"].includes(visibility)) {
      const error = new Error("Visibility must be 'private' or 'public_proof'");
      error.statusCode = 400;
      throw error;
    }

    const evidence = await toggleEvidenceVisibility({
      evidenceId: req.params.eid,
      caseId: req.params.id,
      ownerId: req.user.id,
      visibility,
    });

    return res.status(200).json({
      success: true,
      message: "Visibility updated",
      data: {
        evidence,
      },
    });
  } catch (error) {
    return next(error);
  }
}
