
import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export const uploadImageToCloudinary = async (file) => {
    // 1. Request a fresh upload signature from Spring Boot.
    const token = localStorage.getItem("userToken");

    const signatureResponse = await axios.get(
        `${BACKEND_URL}/api/admin/cloudinary/signature`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const {
        signature,
        timestamp,
        apiKey,
        cloudName,
        folder,
    } = signatureResponse.data;

    // 2. Prepare the signed upload request.
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", timestamp);
    formData.append("signature", signature);
    formData.append("folder", folder);

    // 3. Upload directly to Cloudinary.
    const uploadResponse = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        formData
    );

    // 4. Return the permanent HTTPS image URL.
    return {
        url: uploadResponse.data.secure_url,
        altText: file.name,
    };
};
