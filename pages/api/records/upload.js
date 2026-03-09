import fs from "fs";
import path from "path";
import formidable from "formidable";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/session";
import { ensureUploadDir } from "../../../lib/upload";
import { generateSHA256 } from "../../../lib/hash";
import { generateNextRecordCode } from "../../../lib/codes";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, message: "Method not allowed" });
  }

  try {
    const session = await getSession(req, res);

    if (!session.user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated",
      });
    }

    if (session.user.role !== "PATIENT") {
      return res.status(403).json({
        success: false,
        message: "Only patients can upload records",
      });
    }

    const uploadDir = ensureUploadDir();

    const form = formidable({
      multiples: false,
      uploadDir,
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024,
      filter: ({ mimetype }) => {
        return (
          mimetype === "application/pdf" ||
          mimetype === "image/jpeg" ||
          mimetype === "image/png"
        );
      },
    });

    const { fields, files } = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        else resolve({ fields, files });
      });
    });

    const recordType = Array.isArray(fields.recordType)
      ? fields.recordType[0]
      : fields.recordType;

    if (!recordType) {
      return res.status(400).json({
        success: false,
        message: "recordType is required",
      });
    }

    const uploadedFile = Array.isArray(files.file) ? files.file[0] : files.file;

    if (!uploadedFile) {
      return res.status(400).json({
        success: false,
        message: "File is required",
      });
    }

    const fileBuffer = fs.readFileSync(uploadedFile.filepath);
    const recordHash = generateSHA256(fileBuffer);

    const recordCode = await generateNextRecordCode(prisma);

    const savedRecord = await prisma.medicalRecord.create({
      data: {
        recordCode,
        fileName: uploadedFile.originalFilename || "unknown",
        filePath: uploadedFile.filepath,
        fileSize: uploadedFile.size,
        mimeType: uploadedFile.mimetype || "application/octet-stream",
        recordType,
        recordHash,
        patientId: session.user.id,
      },
    });

    return res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      record: savedRecord,
    });
  } catch (error) {
    console.error("UPLOAD ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Upload failed",
      error: error.message,
    });
  }
}
