import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  generateCertificateController,
  verifyCertificateController,
} from "../controllers/certificate.controller.js";

const router = Router();

router.post("/:evidenceId", requireAuth, generateCertificateController);
router.get("/:certId", verifyCertificateController);

export default router;
