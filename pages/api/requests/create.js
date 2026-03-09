import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/session";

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

    if (session.user.role !== "DOCTOR") {
      return res.status(403).json({
        success: false,
        message: "Only doctors can create access requests",
      });
    }

    const { patientId, recordId } = req.body;

    if (!patientId || !recordId) {
      return res.status(400).json({
        success: false,
        message: "patientId and recordId are required",
      });
    }

    const record = await prisma.medicalRecord.findUnique({
      where: { id: recordId },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    if (record.patientId !== patientId) {
      return res.status(400).json({
        success: false,
        message: "Record does not belong to the provided patient",
      });
    }

    const existingRequest = await prisma.accessRequest.findFirst({
      where: {
        doctorId: session.user.id,
        patientId,
        recordId,
        status: "PENDING",
      },
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: "A pending request already exists for this record",
      });
    }

    const request = await prisma.accessRequest.create({
      data: {
        doctorId: session.user.id,
        patientId,
        recordId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Access request created successfully",
      request,
    });
  } catch (error) {
    console.error("CREATE REQUEST ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create access request",
      error: error.message,
    });
  }
}
