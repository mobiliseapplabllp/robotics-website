import nodemailer from "nodemailer";

// Vercel serverless function — POST /api/contact
//
// Mirrors the mailer.php / mail-config.php pattern already used on
// mobilise.co.in (PHPMailer over SMTP), adapted to Node since this site is
// a static Vite SPA on Vercel rather than a PHP host. All SMTP credentials
// live in Vercel Project Settings → Environment Variables — none are
// hardcoded here. Sends a team notification plus a best-effort "thank you"
// auto-reply to the person who submitted the form.
//
// Required env vars: SMTP_HOST, SMTP_PORT, SMTP_SECURE ("true"/"false"),
// SMTP_USER, SMTP_PASS, SMTP_FROM, SMTP_FROM_NAME, ENQUIRY_EMAIL, CC_EMAIL.

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildTeamNotificationHtml(data) {
  const rows = [
    ["Name", data.name],
    ["Company", data.company],
    ["Email", data.email],
    ["Phone", data.phone],
    ["How did they hear about us?", data.hearAboutUs],
    ["Inquiry type", data.inquiryType],
    ["Product of interest", data.product],
    ["Submitted from", data.submittedFromUrl],
  ].filter(([, value]) => !!value);

  const rowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px;color:#666;white-space:nowrap;">${escapeHtml(label)}</td><td style="padding:6px 12px;color:#111;font-weight:600;">${escapeHtml(value)}</td></tr>`
    )
    .join("");

  return `
<div style="font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;">
  <p>New inquiry from the <b>Mobilise Robotics</b> website contact form:</p>
  <table style="border-collapse:collapse;width:100%;margin:16px 0;">${rowsHtml}</table>
  ${data.message ? `<p style="margin-top:16px;"><b>Message:</b><br/>${escapeHtml(data.message).replace(/\n/g, "<br/>")}</p>` : ""}
</div>`;
}

function buildAutoReplyHtml(name) {
  return `
<div style="font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;">
  <p>Hi ${escapeHtml(name)},</p>
  <p>Greetings from <b>Mobilise App Lab Limited</b>!</p>
  <p>Thanks for reaching out — we've received your inquiry and our India team will respond within 2 business hours.</p>
  <p>We appreciate your interest and look forward to connecting with you.</p>
  <p>Warm regards,</p>
  <div style="border-top:2px solid #00386b;margin-top:24px;padding-top:24px;">
    <p style="margin-bottom:4px;">
      <b>Team Mobilise</b><br/>
      <a href="https://fmrobots.in/" style="color:#00386b;text-decoration:none;">www.fmrobots.in</a><br/>
      <a href="mailto:contact@mobilise.co.in" style="color:#00386b;text-decoration:none;">contact@mobilise.co.in</a>
    </p>
    <p style="margin-top:16px;">
      <b style="display:block;margin-bottom:8px;color:#333;font-size:14px;">Follow Us:</b>
      <a href="https://www.linkedin.com/company/MobiliseAppLab" style="display:inline-block;margin-right:10px;"><img src="https://cdn-icons-png.flaticon.com/32/174/174857.png" width="24" height="24" alt="LinkedIn"></a>
      <a href="https://x.com/MobiliseAppLab" style="display:inline-block;margin-right:10px;"><img src="https://cdn-icons-png.flaticon.com/32/5968/5968830.png" width="24" height="24" alt="X"></a>
      <a href="https://www.facebook.com/MobiliseAppLab" style="display:inline-block;margin-right:10px;"><img src="https://cdn-icons-png.flaticon.com/32/174/174848.png" width="24" height="24" alt="Facebook"></a>
      <a href="https://www.instagram.com/MobiliseAppLab" style="display:inline-block;margin-right:10px;"><img src="https://cdn-icons-png.flaticon.com/32/174/174855.png" width="24" height="24" alt="Instagram"></a>
      <a href="https://www.youtube.com/@MobiliseAppLab" style="display:inline-block;margin-right:10px;"><img src="https://cdn-icons-png.flaticon.com/32/174/174883.png" width="24" height="24" alt="YouTube"></a>
      <a href="https://api.whatsapp.com/send?phone=919289902728" style="display:inline-block;"><img src="https://cdn-icons-png.flaticon.com/32/733/733585.png" width="24" height="24" alt="WhatsApp"></a>
    </p>
  </div>
</div>`;
}

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: SMTP_SECURE === "true", // false = STARTTLS (587), true = implicit TLS (465)
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const {
    name, email, phone, company, message,
    hearAboutUs, inquiryType, product, submittedFromUrl,
  } = req.body || {};

  if (!name || !email || !phone || !company) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const {
    SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM, SMTP_FROM_NAME,
    // Default to the same inbox mobilise.co.in's contact form already
    // uses; override via Vercel env vars if robotics inquiries should
    // route somewhere else in future.
    ENQUIRY_EMAIL = "marketings@mobilise.co.in",
    CC_EMAIL = "ashish.sharma@mobilise.co.in",
  } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.error("Contact mailer: missing SMTP environment configuration");
    return res.status(500).json({ error: "Mail server not configured" });
  }

  const transporter = createTransporter();
  const fromHeader = `"${SMTP_FROM_NAME || "Mobilise Robotics"}" <${SMTP_FROM || SMTP_USER}>`;

  try {
    await transporter.sendMail({
      from: fromHeader,
      to: ENQUIRY_EMAIL,
      cc: CC_EMAIL || undefined,
      replyTo: email,
      subject: `[Robotics Website] New Inquiry from ${name} (${company})`,
      html: buildTeamNotificationHtml({ name, email, phone, company, message, hearAboutUs, inquiryType, product, submittedFromUrl }),
    });
  } catch (err) {
    console.error("Contact mailer: team notification failed:", err);
    return res.status(502).json({ error: "Failed to send email" });
  }

  // Best-effort auto-reply — the team notification above is the part that
  // matters, so a failure here shouldn't turn into an error response.
  try {
    await transporter.sendMail({
      from: fromHeader,
      to: email,
      subject: "Thanks for contacting Mobilise Robotics",
      html: buildAutoReplyHtml(name),
    });
  } catch (err) {
    console.error("Contact mailer: auto-reply failed:", err);
  }

  return res.status(200).json({ ok: true });
}
