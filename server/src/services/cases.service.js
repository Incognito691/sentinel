import Case from "../models/Case.model.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function mapCase(caseDocument) {
  return {
    id: caseDocument._id,
    owner: caseDocument.owner,
    title: caseDocument.title,
    description: caseDocument.description,
    status: caseDocument.status,
    defaultEvidenceVisibility: caseDocument.defaultEvidenceVisibility,
    createdAt: caseDocument.createdAt,
    updatedAt: caseDocument.updatedAt,
  };
}

export async function createCase({
  ownerId,
  title,
  description,
  defaultEvidenceVisibility,
}) {
  const caseDocument = await Case.create({
    owner: ownerId,
    title: title.trim(),
    description: typeof description === "string" ? description.trim() : "",
    defaultEvidenceVisibility:
      defaultEvidenceVisibility === "public_proof" ? "public_proof" : "private",
  });

  return mapCase(caseDocument);
}

export async function listUserCases(ownerId) {
  const cases = await Case.find({
    owner: ownerId,
    status: "active",
  }).sort({ createdAt: -1 });

  return cases.map(mapCase);
}

export async function getUserCaseById({ caseId, ownerId }) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: ownerId,
  });

  if (!caseDocument) {
    throw createHttpError("Case not found", 404);
  }

  return mapCase(caseDocument);
}

export async function updateUserCase({
  caseId,
  ownerId,
  title,
  description,
  defaultEvidenceVisibility,
}) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: ownerId,
  });

  if (!caseDocument) {
    throw createHttpError("Case not found", 404);
  }

  if (typeof title === "string") {
    caseDocument.title = title.trim();
  }

  if (typeof description === "string") {
    caseDocument.description = description.trim();
  }

  if (typeof defaultEvidenceVisibility === "string") {
    caseDocument.defaultEvidenceVisibility =
      defaultEvidenceVisibility === "public_proof" ? "public_proof" : "private";
  }

  await caseDocument.save();

  return mapCase(caseDocument);
}

export async function archiveUserCase({ caseId, ownerId }) {
  const caseDocument = await Case.findOne({
    _id: caseId,
    owner: ownerId,
  });

  if (!caseDocument) {
    throw createHttpError("Case not found", 404);
  }

  caseDocument.status = "archived";
  await caseDocument.save();

  return mapCase(caseDocument);
}
