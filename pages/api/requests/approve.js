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

    if (session.user.role !== "PATIENT") {
      return res.status(403).json({
        success: false,
        message: "Only patients can approve or reject requests",
      });
    }

    const { requestId, action } = req.body;

    if (!requestId || !action) {
      return res.status(400).json({
        success: false,
        message: "requestId and action are required",
      });
    }

    if (!["APPROVED", "REJECTED"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid action",
      });
    }

    const existingRequest = await prisma.accessRequest.findUnique({
      where: { id: requestId },
    });

    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (existingRequest.patientId !== session.user.id) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const updatedRequest = await prisma.accessRequest.update({
      where: { id: requestId },
      data: {
        status: action,
        approvedAt: action === "APPROVED" ? new Date() : null,
      },
    });

    return res.status(200).json({
      success: true,
      message: `Request ${action.toLowerCase()} successfully`,
      request: updatedRequest,
    });
  } catch (error) {
    console.error("APPROVE REQUEST ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update request",
      error: error.message,
    });
  }
}
