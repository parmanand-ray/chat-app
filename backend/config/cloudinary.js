import { v2 as cloudinary } from "cloudinary";

// Cloudinary optional hai — keys nahi hain to image upload feature band rahega (app crash nahi hoga)
export const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDE_NAME &&
      process.env.CLOUDE_API_KEY &&
      process.env.CLOUDE_API_SECRET,
  );

let configured = false;
const ensureConfig = () => {
  if (configured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDE_NAME,
    api_key: process.env.CLOUDE_API_KEY,
    api_secret: process.env.CLOUDE_API_SECRET,
  });
  configured = true;
};

// Memory buffer (multer memoryStorage) ko seedha Cloudinary pe stream karo — disk pe kuch save nahi hota
const uploadOnCloude = (buffer, folder = "talko") => {
  if (!buffer || !isCloudinaryConfigured()) return Promise.resolve(null);
  ensureConfig();

  return new Promise((resolve) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) {
          console.error(`Cloudinary Error: ${error.message}`);
          return resolve(null);
        }
        resolve(result.secure_url);
      },
    );
    stream.end(buffer);
  });
};

export default uploadOnCloude;
