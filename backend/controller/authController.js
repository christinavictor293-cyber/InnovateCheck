
import User from "../model/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import sanitizeOutput from "../utils/sanitizeOutput.js";
import logger from "../utils/logger.js";

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// Cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
};

// Register user
export const registerUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email: email.toLowerCase().trim(),
            password: hashedPassword
        });

        const token = generateToken(user._id);

        res.cookie("token", token, cookieOptions);

        logger.info("User registered successfully", {
            userId: user._id,
            email: user.email
        });

        res.status(201).json({
            success: true,
            message: "Registration successful",
            user: sanitizeOutput(user)
        });
    }
    catch (error) {
        next(error);
    }
};

// Login user
export const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user._id);

        res.cookie("token", token, cookieOptions);

        logger.info("User logged in successfully", {
            userId: user._id,
            email: user.email
        });

        res.status(200).json({
            success: true,
            message: "Login successful",
            user: sanitizeOutput(user)
        });
    }
    catch (error) {
        next(error);
    }
};

// Get currently logged-in user
export const getCurrentUser = async (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            user: sanitizeOutput(req.user)
        });
    }
    catch (error) {
        next(error);
    }
};

// Logout user
export const logoutUser = async (req, res, next) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
        });

        logger.info("User logged out", {
            userId: req.user._id
        });

        res.status(200).json({
            success: true,
            message: "Logout successful"
        });
    }
    catch (error) {
        next(error);
    }
};
