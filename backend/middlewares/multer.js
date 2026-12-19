import multer from "multer";

// Files memory me rakho (disk pe nahi) — seedha Cloudinary pe stream hongi.
// Isse filename clash / path traversal jaisi problems khatam.
export const MAX_IMAGE_MB = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
  const err = new Error("Only JPG, PNG, WEBP or GIF images are allowed");
  err.status = 400;
  cb(err);
};

export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_IMAGE_MB * 1024 * 1024, files: 1 },
});
