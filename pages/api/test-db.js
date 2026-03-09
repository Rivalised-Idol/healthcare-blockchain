import { prisma } from "../../lib/prisma";

export default async function handler(req, res) {
  try {
    const userCount = await prisma.user.count();

    return res.status(200).json({
      success: true,
      message: "Database connected successfully",
      userCount,
    });
  } catch (error) {
    console.error("DB TEST ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message,
    });
  }
}
