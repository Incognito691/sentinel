import {
  createCase,
  listUserCases,
  getUserCaseById,
  updateUserCase,
  archiveUserCase,
} from "../services/cases.service.js";

function validateCreateCaseBody(body) {
  const { title, description, defaultEvidenceVisibility } = body;

  if (!title || typeof title !== "string") {
    const error = new Error("Title is required");
    error.statusCode = 400;
    throw error;
  }

  if (description !== undefined && typeof description !== "string") {
    const error = new Error("Description must be a string");
    error.statusCode = 400;
    throw error;
  }

  if (
    defaultEvidenceVisibility !== undefined &&
    !["private", "public_proof"].includes(defaultEvidenceVisibility)
  ) {
    const error = new Error("Invalid default evidence visibility");
    error.statusCode = 400;
    throw error;
  }
}

function validateUpdateCaseBody(body) {
  const { title, description, defaultEvidenceVisibility } = body;

  if (
    title === undefined &&
    description === undefined &&
    defaultEvidenceVisibility === undefined
  ) {
    const error = new Error(
      "At least one field is required to update the case",
    );
    error.statusCode = 400;
    throw error;
  }

  if (title !== undefined && typeof title !== "string") {
    const error = new Error("Title must be a string");
    error.statusCode = 400;
    throw error;
  }

  if (description !== undefined && typeof description !== "string") {
    const error = new Error("Description must be a string");
    error.statusCode = 400;
    throw error;
  }

  if (
    defaultEvidenceVisibility !== undefined &&
    !["private", "public_proof"].includes(defaultEvidenceVisibility)
  ) {
    const error = new Error("Invalid default evidence visibility");
    error.statusCode = 400;
    throw error;
  }
}

export async function createCaseController(req, res, next) {
  try {
    validateCreateCaseBody(req.body);

    const caseData = await createCase({
      ownerId: req.user.id,
      title: req.body.title,
      description: req.body.description,
      defaultEvidenceVisibility: req.body.defaultEvidenceVisibility,
    });

    return res.status(201).json({
      success: true,
      message: "Case created successfully",
      data: {
        case: caseData,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listCasesController(req, res, next) {
  try {
    const cases = await listUserCases(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Cases fetched successfully",
      data: {
        cases,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getCaseByIdController(req, res, next) {
  try {
    const caseData = await getUserCaseById({
      caseId: req.params.id,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Case fetched successfully",
      data: {
        case: caseData,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateCaseController(req, res, next) {
  try {
    validateUpdateCaseBody(req.body);

    const caseData = await updateUserCase({
      caseId: req.params.id,
      ownerId: req.user.id,
      title: req.body.title,
      description: req.body.description,
      defaultEvidenceVisibility: req.body.defaultEvidenceVisibility,
    });

    return res.status(200).json({
      success: true,
      message: "Case updated successfully",
      data: {
        case: caseData,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function archiveCaseController(req, res, next) {
  try {
    const caseData = await archiveUserCase({
      caseId: req.params.id,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Case archived successfully",
      data: {
        case: caseData,
      },
    });
  } catch (error) {
    return next(error);
  }
}
