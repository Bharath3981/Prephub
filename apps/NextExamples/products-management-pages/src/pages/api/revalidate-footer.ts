import type { NextApiRequest, NextApiResponse } from "next";

// POST /api/revalidate-footer: the "Clear footer cache" button. It rebuilds the stored /footer-management page now.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "Method not allowed" });
  }
  await res.revalidate("/footer-management");
  return res.status(200).json({ ok: true });
}
