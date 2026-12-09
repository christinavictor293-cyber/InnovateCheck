
import jwt from "jsonwebtoken";
import User from "../model/User.js";

const socketAuth = async (socket, next) => {
    try {
        // Get JWT cookie from browser
        const cookieHeader = socket.handshake.headers.cookie || "";

        const tokenCookie = cookieHeader
            .split(";")
            .find((cookie) => cookie.trim().startsWith("token="));

        if (!tokenCookie) {
            return next(new Error("Authentication required"));
        }

        // Extract token
        const token = decodeURIComponent(
            tokenCookie.trim().substring("token=".length)
        );

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Find user in MongoDB
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return next(new Error("User not found"));
        }

        // Attach authenticated user to socket
        socket.user = user;

        next();
    }
    catch (error) {
        next(new Error("Invalid or expired authentication"));
    }
};

export default socketAuth;
