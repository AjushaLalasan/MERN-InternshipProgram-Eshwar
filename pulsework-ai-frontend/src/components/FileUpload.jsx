import React from "react";
import { useForm } from "react-hook-form";
import api from "../config/api";

function FileUpload() {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const selectedFile = watch("file");

  // Handle file upload
  const onSubmit = async (data) => {
    const formData = new FormData();

    formData.append("file", data.file[0]);

    try {
      const response = await api.post("/upload", formData);

      alert(response.data.message);

      console.log("Uploaded File:", response.data.file);

      reset();
    } catch (error) {
      console.error("Upload Error:", error);

      alert(error.response?.data?.message || "File upload failed");
    }
  };

  return (
    <div
      style={{
        width: "400px",
        margin: "50px auto",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "8px",
      }}
    >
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

        {errors.file && <p style={{ color: "red" }}>{errors.file.message}</p>}

        {selectedFile?.[0] && <p>Selected: {selectedFile[0].name}</p>}

        <br />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Uploading..." : "Upload File"}
        </button>
      </form>
    </div>
  );
}

export default FileUpload;
