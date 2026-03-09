import fs from "fs";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/session";

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed",
    });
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
        message: "Only patients can delete records",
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

    if (record.patientId !== session.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    await prisma.accessRequest.deleteMany({
      where: { recordId: record.id },
    });

    await prisma.medicalRecord.delete({
      where: { id: record.id },
    });

    if (fs.existsSync(record.filePath)) {
      fs.unlinkSync(record.filePath);
    }

    return res.status(200).json({
      success: true,
      message: "Record deleted successfully",
    });
  } catch (error) {
    console.error("DELETE RECORD ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete record",
      error: error.message,
    });
  }
}
