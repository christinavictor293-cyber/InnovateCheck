
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import aiRateLimiter from "../middleware/aiRateLimiter.js";
import getGemini from "../config/gemini.js";
import logger from "../utils/logger.js";

const router = express.Router();

// Protect AI routes
router.use(authMiddleware);

// Limit repeated AI requests
router.use(aiRateLimiter);

// Generate AI analysis
router.post("/analyze", async (req, res, next) => {
    try {
        const { ideaTitle, ideaDescription, features } = req.body;

        if (!ideaTitle || !ideaDescription || !features) {
            return res.status(400).json({
                success: false,
                message: "Please provide idea title, description and features"
            });
        }

        const ai = getGemini();

        const prompt = `
            Analyze the following project idea.

            Title: ${ideaTitle}
            Description: ${ideaDescription}
            Features: ${features.join(", ")}

            Provide:
            1. A short summary.
            2. Main strengths.
            3. Possible improvements.
            4. Suggestions for additional features.

            Do not invent similarity percentages.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        // Log successful AI analysis
        logger.info("AI analysis completed successfully", {
            userId: req.user._id,
            ideaTitle: ideaTitle
        });

        res.status(200).json({
            success: true,
            message: "AI analysis completed",
            analysis: response.text
        });
    }
    catch (error) {
        next(error);
    }
});

export default router;
