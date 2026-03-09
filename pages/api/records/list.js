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

    let records = [];

    if (session.user.role === "PATIENT") {
      records = await prisma.medicalRecord.findMany({
        where: {
          patientId: session.user.id,
        },
        orderBy: {
          uploadedAt: "desc",
        },
      });
    } else {
      records = [];
    }

    return res.status(200).json({
      success: true,
      records,
    });
  } catch (error) {
    console.error("LIST RECORDS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch records",
      error: error.message,
    });
  }
}
