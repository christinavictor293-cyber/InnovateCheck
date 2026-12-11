
import Idea from "../model/Idea.js";
import Assessment from "../model/Assessment.js";

// Common words that should not affect text similarity
const stopWords = [
    "the", "and", "for", "with", "this", "that",
    "from", "are", "was", "were", "have", "has",
    "will", "can", "you", "your", "our", "their",
    "into", "using", "use", "based"
];

// Convert text into individual words
const getWords = (text) => {
    return new Set(
        text.toLowerCase()
            .replace(/[^a-z0-9\s]/g, "")
            .split(/\s+/)
            .filter((word) =>
                word.length > 2 && !stopWords.includes(word)
            )
    );
};

// Calculate text similarity
const calculateTextSimilarity = (text1, text2) => {
    const words1 = getWords(text1);
    const words2 = getWords(text2);

    const commonWords = [...words1].filter(
        (word) => words2.has(word)
    );

    const allWords = new Set([...words1, ...words2]);

    if (allWords.size === 0) {
        return 0;
    }

    return (commonWords.length / allWords.size) * 100;
};

// Normalize feature names
const normalizeFeature = (feature) => {
    return feature.trim().toLowerCase().replace(/\s+/g, " ");
};

// Compare two ideas
const compareIdeas = (idea1, idea2) => {
    const features1 = new Set(
        idea1.features.map(normalizeFeature)
    );

    const features2 = new Set(
        idea2.features.map(normalizeFeature)
    );

    const matchingNames = [...features1].filter(
        (feature) => features2.has(feature)
    );

    const allFeatures = new Set([
        ...features1,
        ...features2
    ]);

    const featureSimilarity = allFeatures.size === 0
        ? 0
        : (matchingNames.length / allFeatures.size) * 100;

    const matchingFeatures = idea1.features.filter(
        (feature) =>
            matchingNames.includes(normalizeFeature(feature))
    );

    const text1 = idea1.title + " " + idea1.description;
    const text2 = idea2.title + " " + idea2.description;

    const textSimilarity = calculateTextSimilarity(text1, text2);

    const similarityPercentage = Math.round(
        (featureSimilarity * 0.7) + (textSimilarity * 0.3)
    );

    return {
        idea: idea2._id,
        similarityPercentage,
        matchingFeatures
    };
};

// Create similarity assessment
export const createAssessment = async (req, res, next) => {
    try {
        const { ideaId } = req.body;

        if (!ideaId) {
            return res.status(400).json({
                success: false,
                message: "Please provide an idea ID"
            });
        }

        const submittedIdea = await Idea.findOne({
            _id: ideaId,
            createdBy: req.user._id
        });

        if (!submittedIdea) {
            return res.status(404).json({
                success: false,
                message: "Idea not found or you do not have permission to assess it"
            });
        }

        const existingIdeas = await Idea.find({
            _id: { $ne: submittedIdea._id }
        });

        const comparisonResults = existingIdeas.map((idea) =>
            compareIdeas(submittedIdea, idea)
        );

        comparisonResults.sort(
            (a, b) => b.similarityPercentage - a.similarityPercentage
        );

        const overallSimilarity = comparisonResults.length > 0
            ? comparisonResults[0].similarityPercentage
            : 0;

        const assessment = await Assessment.create({
            idea: submittedIdea._id,
            comparedIdeas: comparisonResults,
            overallSimilarity,
            status: "Completed",
            assessedBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Idea assessment completed successfully",
            assessment
        });
    }
    catch (error) {
        next(error);
    }
};

// Get logged-in user's assessment history
export const getAssessments = async (req, res, next) => {
    try {
        const assessments = await Assessment.find({
            assessedBy: req.user._id
        })
            .populate("idea", "title description")
            .populate("comparedIdeas.idea", "title description features")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: assessments.length,
            assessments
        });
    }
    catch (error) {
        next(error);
    }
};
export default (first) => {second}
// Get one assessment
export const getAssessmentById = async (req, res, next) => {
    try {
        const assessment = await Assessment.findOne({
            _id: req.params.id,
            assessedBy: req.user._id
        })
            .populate("idea")
            .populate("comparedIdeas.idea");

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: "Assessment not found"
            });
        }

        res.status(200).json({
            success: true,
            assessment
        });
    }
    catch (error) {
        next(error);
    }
};

// Admin: Get all users' assessments
export const getAllAssessments = async (req, res, next) => {
    try {
        const assessments = await Assessment.find()
            .populate("idea", "title description")
            .populate("assessedBy", "name email role")
            .populate("comparedIdeas.idea", "title description features")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: assessments.length,
            assessments
        });
    }
    catch (error) {
        next(error);
    }
};
