
import express from "express";

import {
    createIdea,
    getIdeas,
    getMyIdeas,
    getIdeaById,
    updateIdea,
    deleteIdea
} from "../controller/ideaController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All idea routes require login
router.use(authMiddleware);

// Create a new idea
router.post("/", createIdea);

// Get all ideas with search and filter
router.get("/", getIdeas);

// Get logged-in user's ideas
router.get("/my-ideas", getMyIdeas);

// Get one idea
router.get("/:id", getIdeaById);

// Update an idea
router.put("/:id", updateIdea);

// Delete an idea
router.delete("/:id", deleteIdea);

export default router;
