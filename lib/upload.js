// makes sure upload folder exists before saving files.

import fs from "fs";
import path from "path";

export function ensureUploadDir() {
  const uploadDir = path.join(process.cwd(), "uploads");

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  return uploadDir;
}
