
import mongoose from "mongoose";

const ideaSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        features: {
            type: [String],
            required: true
        },

        category: {
            type: String,
            default: "General",
            trim: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

const Idea = mongoose.model("Idea", ideaSchema);

export default Idea;
