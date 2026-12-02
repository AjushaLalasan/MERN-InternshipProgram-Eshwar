import React, { useState } from "react";
import { useForm } from "react-hook-form";
import api from "../config/api";

function FileUpload() {
  const [uploadedImage, setUploadedImage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const selectedFile = watch("file");

  const onSubmit = async (data) => {
    const formData = new FormData();

    formData.append("file", data.file[0]);

    try {
      const response = await api.post("/upload", formData);

      alert(response.data.message);

      setUploadedImage(response.data.file.url);

      console.log("Uploaded File:", response.data.file);

      reset();
    } catch (error) {
      console.error("Upload Error:", error);

      alert(error.response?.data?.message || "File upload failed");
    }
  };

  return (
    <div>
      <h2>File Upload</h2>

      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Select File:</label>

        <input
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          {...register("file", {
            required: "Please select a file",
            validate: {
              fileSize: (files) =>
                files[0]?.size <= 2 * 1024 * 1024 ||
                "File size must not exceed 2 MB",
              fileType: (files) =>
                ["image/jpeg", "image/png", "application/pdf"].includes(
                  files[0]?.type,
                ) || "Only JPG, JPEG, PNG and PDF files are allowed",
            },
          })}
        />

        {errors.file && <p>{errors.file.message}</p>}

        {selectedFile?.[0] && <p>Selected: {selectedFile[0].name}</p>}

        <br></br>
        <br></br>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Uploading..." : "Upload File"}
        </button>
      </form>

      {uploadedImage && (
        <div>
          <h3>Uploaded Image</h3>
          <img src={uploadedImage} alt="Uploaded" width="500" />
        </div>
      )}
    </div>
  );
}

export default FileUpload;
