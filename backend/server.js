
import "dotenv/config";
import { createServer } from "http";
import { Server } from "socket.io";

import app from "./app.js";
import connectDB from "./config/db.js";
import socketAuth from "./middleware/socketAuth.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        // Create HTTP server
        const httpServer = createServer(app);

        // Create Socket.IO server
        const io = new Server(httpServer, {
            cors: {
                origin: [
                    "http://localhost:5173",
                    "http://localhost:5174"
                ],
                credentials: true
            }
        });

        // Authenticate socket connections
        io.use(socketAuth);

        // Handle connected users
        io.on("connection", (socket) => {
            console.log("User connected:", socket.user._id);

            // Join workspace room
            socket.join("workspace");

            // Confirm connection
            socket.emit("connected", {
                message: "Connected to InnovateCheck workspace"
            });

            // Receive chat messages
            socket.on("chat:send", (message) => {

                // Validate message
                if (
                    typeof message !== "string" ||
                    !message.trim() ||
                    message.length > 500
                ) {
                    return;
                }

                const chatMessage = {
                    userId: socket.user._id,
                    userName: socket.user.name || socket.user.email,
                    message: message.trim(),
                    time: new Date()
                };

                // Broadcast message to workspace
                io.to("workspace").emit(
                    "chat:message",
                    chatMessage
                );
            });

            // Handle disconnection
            socket.on("disconnect", () => {
                console.log("User disconnected:", socket.user._id);
            });
        });

        // Make Socket.IO available to Express routes
        app.set("io", io);

        // Start server
        httpServer.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Socket.IO server is ready");
        });

    }
    catch (error) {
        console.log("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
