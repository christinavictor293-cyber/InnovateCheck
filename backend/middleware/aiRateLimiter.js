
import rateLimit from "express-rate-limit";

const aiRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    max: 10,

    message: {
        success: false,
        message: "Too many AI requests. Please try again after 15 minutes."
    },

    standardHeaders: true,

    legacyHeaders: false
});

export default aiRateLimiter;
