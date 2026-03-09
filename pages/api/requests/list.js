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

    let requests = [];

    if (session.user.role === "PATIENT") {
      requests = await prisma.accessRequest.findMany({
        where: {
          patientId: session.user.id,
        },
        include: {
          doctor: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          record: {
            select: {
              id: true,
              recordCode: true,
              fileName: true,
              recordType: true,
              uploadedAt: true,
            },
          },
        },
        orderBy: {
          requestedAt: "desc",
        },
      });
    } else if (session.user.role === "DOCTOR") {
      requests = await prisma.accessRequest.findMany({
        where: {
          doctorId: session.user.id,
        },
        include: {
          patient: {
            select: {
              id: true,
              name: true,
              email: true,
              patientCode: true,
            },
          },
          record: {
            select: {
              id: true,
              recordCode: true,
              fileName: true,
              recordType: true,
              uploadedAt: true,
            },
          },
        },
        orderBy: {
          requestedAt: "desc",
        },
      });
    }

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error("LIST REQUESTS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch requests",
      error: error.message,
    });
  }
}
