import { getSession } from "../../../lib/session";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, message: "Method not allowed" });
  }

  const session = await getSession(req, res);
  await session.destroy();

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
}
