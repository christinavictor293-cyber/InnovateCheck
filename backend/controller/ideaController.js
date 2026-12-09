
import Idea from "../model/Idea.js";
import logger from "../utils/logger.js";

// Send live workspace activity
const sendActivity = (req, action, ideaTitle) => {
    const io = req.app.get("io");

    if (io) {
        io.to("workspace").emit("activity:new", {
            action,
            description: `${req.user.name || req.user.email} ${action} the idea "${ideaTitle}"`,
            userId: req.user._id,
            userName: req.user.name || req.user.email,
            time: new Date()
        });
    }
};

// Create a new idea
export const createIdea = async (req, res, next) => {
    try {
        const { title, description, features, category } = req.body;

        if (!title || !description || !features || features.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide title, description and features"
            });
        }

        const idea = await Idea.create({
            title,
            description,
            features,
            category,
            createdBy: req.user._id
        });

        logger.info("Idea created successfully", {
            userId: req.user._id,
            ideaId: idea._id
        });

        sendActivity(req, "created", idea.title);

        res.status(201).json({
            success: true,
            message: "Idea created successfully",
            idea
        });
    }
    catch (error) {
        next(error);
    }
};

// Get all ideas with search and category filter
export const getIdeas = async (req, res, next) => {
    try {
        const { search, category } = req.query;

        const filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        if (category) {
            filter.category = category;
        }

        const ideas = await Idea.find(filter)
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: ideas.length,
            ideas
        });
    }
    catch (error) {
        next(error);
    }
};

// Get only the logged-in user's ideas
export const getMyIdeas = async (req, res, next) => {
    try {
        const ideas = await Idea.find({
            createdBy: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: ideas.length,
            ideas
        });
    }
    catch (error) {
        next(error);
    }
};

// Get one idea
export const getIdeaById = async (req, res, next) => {
    try {
        const idea = await Idea.findById(req.params.id)
            .populate("createdBy", "name email");

        if (!idea) {
            return res.status(404).json({
                success: false,
                message: "Idea not found"
            });
        }

        res.status(200).json({
            success: true,
            idea
        });
    }
    catch (error) {
        next(error);
    }
};

// Update an idea
export const updateIdea = async (req, res, next) => {
    try {
        const { title, description, features, category } = req.body;

        const idea = await Idea.findOneAndUpdate(
            {
                _id: req.params.id,
                createdBy: req.user._id
            },
            {
                title,
                description,
                features,
                category
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!idea) {
            return res.status(404).json({
                success: false,
                message: "Idea not found or access denied"
            });
        }

        logger.info("Idea updated successfully", {
            userId: req.user._id,
            ideaId: idea._id
        });

        sendActivity(req, "updated", idea.title);

        res.status(200).json({
            success: true,
            message: "Idea updated successfully",
            idea
        });
    }
    catch (error) {
        next(error);
    }
};

// Delete an idea
export const deleteIdea = async (req, res, next) => {
    try {
        const idea = await Idea.findOneAndDelete({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!idea) {
            return res.status(404).json({
                success: false,
                message: "Idea not found or access denied"
            });
        }

        logger.info("Idea deleted successfully", {
            userId: req.user._id,
            ideaId: idea._id
        });

        sendActivity(req, "deleted", idea.title);

        res.status(200).json({
            success: true,
            message: "Idea deleted successfully"
        });
    }
    catch (error) {
        next(error);
    }
};
