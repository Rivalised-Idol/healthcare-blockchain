import bcrypt from "bcrypt";
import { prisma } from "../../../lib/prisma";
import { getSession } from "../../../lib/session";
import { generateWallet } from "../../../lib/wallet";
import { generateNextPatientCode } from "../../../lib/codes";
import { encryptText } from "../../../lib/crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, message: "Method not allowed" });
  }

  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!["PATIENT", "DOCTOR"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const wallet = generateWallet();

    let patientCode = null;

    if (role === "PATIENT") {
      patientCode = await generateNextPatientCode(prisma);
    }

    const user = await prisma.user.create({
      data: {
        patientCode,
        name,
        email,
        password: hashedPassword,
        role,
        walletAddress: wallet.address,
        privateKeyEnc: encryptText(wallet.privateKey),
      },
    });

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

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: session.user,
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message,
    });
  }
}
