import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/session";

export default async function handler(req, res) {
  if (req.method !== "GET") {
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

    if (session.user.role !== "DOCTOR") {
      return res.status(403).json({
        success: false,
        message: "Only doctors can view available records",
      });
    }

    const records = await prisma.medicalRecord.findMany({
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            patientCode: true,
          },
        },
      },
      orderBy: {
        uploadedAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      records,
    });
  } catch (error) {
    console.error("ALL RECORDS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch records",
      error: error.message,
    });
  }
}
