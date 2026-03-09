import bcrypt from "bcrypt";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/session";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, message: "Method not allowed" });
  }

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const session = await getSession(req, res);
    session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      patientCode: user.patientCode,
      walletAddress: user.walletAddress,
    };
    await session.save();

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: session.user,
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
}
