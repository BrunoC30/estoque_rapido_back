require("dotenv").config();
const { v2: cloudinary } = require("cloudinary");

// Lê CLOUDINARY_URL automaticamente do ambiente
cloudinary.config({
  secure: true,
});

function uploadBufferToCloudinary(buffer, folder = "mercadinho-rubi/products") {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          { width: 800, crop: "limit" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

module.exports = uploadBufferToCloudinary;