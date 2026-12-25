/**
 * Vercel Serverless Function — POST /api/contact
 * Delivers project inquiries from the 9 Materials website directly via Resend API.
 *
 * Required Vercel Environment Variables:
 *   RESEND_API_KEY     - Your Resend API key (https://resend.com)
 *   CONTACT_TO_EMAIL   - Destination inbox (e.g. info@9materials.com)
 * Optional:
 *   CONTACT_FROM_EMAIL - Verified sender (defaults to onboarding@resend.dev)
 */

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const { name, email, company, role, material, message, website } = body;

    // Honeypot check (silently succeed for bots)
    if (website) {
      return res.status(200).json({ ok: true, delivered: true });
    }

    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: "Name, email, and project details are required." });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(email).trim())) {
      return res.status(400).json({ ok: false, error: "Please provide a valid email address." });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL;
    const fromEmail = process.env.CONTACT_FROM_EMAIL || "9 Materials Website <onboarding@resend.dev>";

    if (!apiKey || !toEmail) {
      return res.status(503).json({
        ok: false,
        code: "NOT_CONFIGURED",
        error: "Email delivery environment variables (RESEND_API_KEY / CONTACT_TO_EMAIL) are not configured yet.",
      });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim();
    const cleanCompany = company ? String(company).trim() : "Not provided";
    const cleanRole = role ? String(role).trim() : "Not specified";
    const cleanMaterial = material ? String(material).trim() : "General inquiry";
    const cleanMessage = String(message).trim();

    const textBody = [
      `New inquiry from 9 Materials website`,
      `====================================`,
      `Role:     ${cleanRole}`,
      `Name:     ${cleanName}`,
      `Email:    ${cleanEmail}`,
      `Company:  ${cleanCompany}`,
      `Material: ${cleanMaterial}`,
      ``,
      `Project Details:`,
      cleanMessage,
    ].join("\n");

    const resendResp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: cleanEmail,
        subject: `[9 Materials Inquiry] ${cleanMaterial} — ${cleanName}`,
        text: textBody,
      }),
    });

    if (!resendResp.ok) {
      const errDetail = await resendResp.text();
      return res.status(502).json({
        ok: false,
        error: "Upstream email provider rejected the request.",
        detail: errDetail.slice(0, 200),
      });
    }

    const result = await resendResp.json();
    return res.status(200).json({ ok: true, delivered: true, id: result.id || null });
  } catch (err) {
    return res.status(500).json({ ok: false, error: "Unexpected server error processing inquiry." });
  }
}
