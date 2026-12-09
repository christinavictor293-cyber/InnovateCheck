
import express from "express";

import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} from "../controller/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// User registration
router.post("/register", registerUser);

// User login
router.post("/login", loginUser);

// Get logged-in user
router.get("/me", authMiddleware, getCurrentUser);

// User logout
router.post("/logout", authMiddleware, logoutUser);

export default router;
