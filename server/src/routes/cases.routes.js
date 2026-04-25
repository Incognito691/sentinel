import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  createCaseController,
  listCasesController,
  getCaseByIdController,
  updateCaseController,
  archiveCaseController,
} from "../controllers/cases.controller.js";
import evidenceRoutes from "./evidence.routes.js";

const router = Router();

router.use(requireAuth);

router.get("/", listCasesController);
router.post("/", createCaseController);
router.get("/:id", getCaseByIdController);
router.patch("/:id", updateCaseController);
router.delete("/:id", archiveCaseController);

router.use("/:id/evidence", evidenceRoutes);

export default router;
