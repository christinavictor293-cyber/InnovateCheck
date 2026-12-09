
import mongoose from "mongoose";

const assessmentSchema = new mongoose.Schema(
    {
        idea: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Idea",
            required: true
        },

        comparedIdeas: [
            {
                idea: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Idea",
                    required: true
                },

                similarityPercentage: {
                    type: Number,
                    required: true,
                    min: 0,
                    max: 100
                },

                matchingFeatures: {
                    type: [String],
                    default: []
                }
            }
        ],

        overallSimilarity: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },

        status: {
            type: String,
            enum: ["Pending", "Completed", "Failed"],
            default: "Pending"
        },

        assessedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

const Assessment = mongoose.model("Assessment", assessmentSchema);

export default Assessment;
