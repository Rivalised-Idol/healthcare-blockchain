import { getSession } from "../../../lib/session";

export default async function handler(req, res) {
  const session = await getSession(req, res);

  if (!session.user) {
    return res.status(401).json({
      success: false,
      message: "Not authenticated",
    });
  }

  return res.status(200).json({
    success: true,
    user: session.user,
  });
}
