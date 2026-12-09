
import cloudinary from "../config/cloudinary.js";

const uploadToCloudinary = async (filePath, folder = "innovatecheck") => {
    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder: folder,
            resource_type: "auto"
        });

        return {
            url: result.secure_url,
            publicId: result.public_id
        };
    }
    catch (error) {
        throw new Error("Cloudinary upload failed: " + error.message);
    }
};

export default uploadToCloudinary;
