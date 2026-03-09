// HASH HELPER: converts an uploaded file into a SHA-256 hash string (importance is that the database stores is and Yusuf + Tayyeba can store and verify it on-chain)

import crypto from "crypto";

export function generateSHA256(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}
