import { config } from "../config";
import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";

cloudinary.config({
  cloud_name: config.cloudinary_cloud_name,
  api_key: config.cloudinary_api_key,
  api_secret: config.cloudinary_api_secret,
});

export default cloudinary;

export interface CloudinaryUploadOptions {
  folder?: string;
  public_id?: string;
  overwrite?: boolean;
  resource_type?: "image" | "video" | "raw" | "auto";
  transformation?: Record<string, any>;
}

export const uploadToCloudinary = (
  file: Express.Multer.File,
  options: CloudinaryUploadOptions = {},
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || "default",
        public_id: options.public_id,
        overwrite: options.overwrite ?? true,
        resource_type: options.resource_type || "auto",
        transformation: options.transformation,
      },
      (error, result) => {
        if (error) return reject(error);

        resolve(result!.secure_url);
      },
    );

    streamifier.createReadStream(file.buffer).pipe(uploadStream);
  });
};
