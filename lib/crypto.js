//Private key encryption helper

import crypto from "crypto";

const ALGORITHM = "aes-256-cbc";
const SECRET_KEY = process.env.PRIVATE_KEY_SECRET;
const IV_LENGTH = 16;

export function encryptText(text) {
  if (!SECRET_KEY || SECRET_KEY.length !== 32) {
    throw new Error("PRIVATE_KEY_SECRET must be exactly 32 characters");
  }

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(SECRET_KEY), iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  return `${iv.toString("hex")}:${encrypted}`;
}

export function decryptText(encryptedText) {
  if (!SECRET_KEY || SECRET_KEY.length !== 32) {
    throw new Error("PRIVATE_KEY_SECRET must be exactly 32 characters");
  }

  const [ivHex, encrypted] = encryptedText.split(":");
  const iv = Buffer.from(ivHex, "hex");

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    Buffer.from(SECRET_KEY),
    iv,
  );

  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}
