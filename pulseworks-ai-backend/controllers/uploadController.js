const File = require("../models/File");

const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a file",
      });
    }

    // Store uploaded file details in MongoDB
    const fileData = new File({
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: `/uploads/${req.file.filename}`,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });

    await fileData.save();

    res.status(201).json({
      message: "File uploaded and details saved successfully",
      file: fileData,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = { uploadFile };
