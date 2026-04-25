import { Router } from "express";
import { uploadEvidence } from "../middleware/upload.middleware.js";
import {
  uploadEvidenceController,
  listEvidenceController,
  downloadEvidenceController,
  verifyEvidenceController,
  toggleVisibilityController,
} from "../controllers/evidence.controller.js";

const router = Router({ mergeParams: true });

router.get("/", listEvidenceController);
router.post("/", uploadEvidence, uploadEvidenceController);
router.get("/:eid/download", downloadEvidenceController);
router.post("/:eid/verify", verifyEvidenceController);
router.patch("/:eid/visibility", toggleVisibilityController);

export default router;
