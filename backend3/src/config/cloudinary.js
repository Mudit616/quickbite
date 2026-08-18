// src/config/cloudinary.js
//
// Configures the Cloudinary SDK from environment variables. Upload/delete
// helper functions belong in services/cloudinary.service.js (Step 3+) —
// this file's only job is getting the SDK ready to use.

import { v2 as cloudinary } from "cloudinary";
import { env } from "./env.js";

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
  secure: true,
});

export default cloudinary;
