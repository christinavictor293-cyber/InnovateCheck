
import express from "express";

import {
    createAssessment,
    getAssessments,
    getAssessmentById,
    getAllAssessments
} from "../controller/assessmentController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Protect all assessment routes
router.use(authMiddleware);

// Admin-only route
router.get(
    "/admin/all",
    roleMiddleware("admin"),
    getAllAssessments
);

// Normal user routes
router.post("/", createAssessment);
router.get("/", getAssessments);
router.get("/:id", getAssessmentById);

export default router;
