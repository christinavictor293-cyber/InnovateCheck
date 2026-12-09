
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

// Import route files
import authRouter from "./route/authRouter.js";
import ideaRouter from "./route/ideaRouter.js";
import assessmentRouter from "./route/assessmentRouter.js";
import aiRouter from "./route/aiRouter.js";
import taskRouter from "./route/taskRouter.js";

// Import error handler
import errorHandler from "./middleware/errorHandler.js";

const app = express();

// Security middleware
app.use(helmet());

// Allow frontend requests
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

// Read JSON request data
app.use(express.json());

app.use(cookieParser());

// Main route
app.get("/", (req, res) => {
    res.send("InnovateCheck Backend Running");
});

// Connect API routes
app.use("/api/auth", authRouter);
app.use("/api/ideas", ideaRouter);
app.use("/api/assessments", assessmentRouter);
app.use("/api/ai", aiRouter);
app.use("/api/tasks", taskRouter);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Global error handler (must be last)
app.use(errorHandler);

export default app;
