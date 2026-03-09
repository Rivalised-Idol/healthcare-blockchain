import fs from "fs";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/session";

export default async function handler(req, res) {
  if (req.method !== "GET") {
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

    const { id } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Record id is required",
      });
    }

    const record = await prisma.medicalRecord.findUnique({
      where: { id },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    if (session.user.role === "PATIENT") {
      if (record.patientId !== session.user.id) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }
    } else if (session.user.role === "DOCTOR") {
      const approvedRequest = await prisma.accessRequest.findFirst({
        where: {
          doctorId: session.user.id,
          recordId: record.id,
          status: "APPROVED",
        },
      });

      if (!approvedRequest) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (!fs.existsSync(record.filePath)) {
      return res.status(404).json({
        success: false,
        message: "File not found on server",
      });
    }

    const fileBuffer = fs.readFileSync(record.filePath);

    res.setHeader("Content-Type", record.mimeType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${record.fileName}"`,
    );

    return res.send(fileBuffer);
  } catch (error) {
    console.error("FETCH RECORD ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch file",
      error: error.message,
    });
  }
}
