import multer from "multer";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;

const storage = multer.memoryStorage();

export const uploadEvidence = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
}).single("file");
