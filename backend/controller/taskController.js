
import Task from "../model/Task.js";
import cloudinary from "../config/cloudinary.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import fs from "fs";

// Send live workspace activity
const sendActivity = (req, action, taskTitle) => {
    const io = req.app.get("io");

    if (io) {
        io.to("workspace").emit("activity:new", {
            action,
            description: `${req.user.name || req.user.email} ${action} the task "${taskTitle}"`,
            userId: req.user._id,
            userName: req.user.name || req.user.email,
            time: new Date()
        });
    }
};

// Get all tasks belonging to the logged-in user
export const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({
            $or: [
                { createdBy: req.user._id },
                { assignedTo: req.user._id }
            ]
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });
    }
    catch (error) {
        next(error);
    }
};

// Create a new task
export const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority, dueDate } = req.body;

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            dueDate,
            assignedTo: req.user._id,
            createdBy: req.user._id
        });

        sendActivity(req, "created", task.title);

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task
        });
    }
    catch (error) {
        next(error);
    }
};

// Update a task
export const updateTask = async (req, res, next) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const { title, description, status, priority, dueDate } = req.body;

        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (status !== undefined) task.status = status;
        if (priority !== undefined) task.priority = priority;
        if (dueDate !== undefined) task.dueDate = dueDate;

        await task.save();

        sendActivity(req, "updated", task.title);

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });
    }
    catch (error) {
        next(error);
    }
};

// Delete a task
export const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        if (task.attachmentPublicId) {
            await cloudinary.uploader.destroy(task.attachmentPublicId);
        }

        sendActivity(req, "deleted", task.title);

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    }
    catch (error) {
        next(error);
    }
};

// Upload task attachment to Cloudinary
export const uploadTaskAttachment = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a file"
            });
        }

        const task = await Task.findOne({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!task) {
            fs.unlink(req.file.path, () => {});

            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const uploadedFile = await uploadToCloudinary(req.file.path);

        if (task.attachmentPublicId) {
            await cloudinary.uploader.destroy(task.attachmentPublicId);
        }

        task.attachmentUrl = uploadedFile.url;
        task.attachmentPublicId = uploadedFile.publicId;

        await task.save();

        fs.unlink(req.file.path, () => {});

        res.status(200).json({
            success: true,
            message: "Attachment uploaded successfully",
            task
        });
    }
    catch (error) {
        if (req.file) {
            fs.unlink(req.file.path, () => {});
        }

        next(error);
    }
};
