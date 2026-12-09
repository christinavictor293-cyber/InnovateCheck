import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    uploadTaskAttachment
} from "../controller/taskController.js";

const router = express.Router();

// Protect all task routes
router.use(authMiddleware);

// Get all tasks
router.get("/", getTasks);

// Create a task
router.post("/", createTask);

// Update a task
router.put("/:id", updateTask);

// Delete a task
router.delete("/:id", deleteTask);

// Upload task attachment
router.post(
    "/:id/attachment",
    upload.single("attachment"),
    uploadTaskAttachment
);

export default router;
