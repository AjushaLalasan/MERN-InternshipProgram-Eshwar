const multer = require("multer");
const path = require("path");

const storage = multer.memoryStorage();

const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf"];

const allowedMimeTypes = ["image/jpeg", "image/png", "application/pdf"];

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (
    allowedExtensions.includes(ext) &&
    allowedMimeTypes.includes(file.mimetype)
  ) {
    cb(null, true);
  } else {
    const error = new Error("Only JPG, JPEG, PNG and PDF files are allowed!");

    error.statusCode = 400;
    cb(error);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
  fileFilter,
});

module.exports = upload;
