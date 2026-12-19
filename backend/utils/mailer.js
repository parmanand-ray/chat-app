import nodemailer from "nodemailer";
import { isProduction } from "../config/generateToken.js";

// SMTP configured hai? (host + user + pass teeno chahiye)
export const isMailConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter = null;
const getTransporter = () => {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = SSL, 587 = STARTTLS
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
};

// Frontend ka public URL — reset link isi se banta hai
export const getClientUrl = () =>
  (
    process.env.CLIENT_URL ||
    process.env.APP_URL ||
    (process.env.FRONTEND_URL || "").split(",")[0] ||
    "http://localhost:5173"
  )
    .trim()
    .replace(/\/$/, "");

// Password reset email bhejo. SMTP nahi hai to:
// - development: link console me print (local testing ke liye)
// - production: sirf warning (token kabhi log nahi hota)
export const sendResetEmail = async ({ to, name, url }) => {
  if (!isMailConfigured()) {
    if (isProduction) {
      console.warn("[mail] SMTP configured nahi hai — password reset email nahi bheja gaya.");
    } else {
      console.log(`[mail] SMTP nahi hai (dev mode). Password reset link for ${to}:\n${url}`);
    }
    return false;
  }

  const safeName = String(name || "there").replace(/[<>&"]/g, "");
  const text = `Hi ${safeName},

We received a request to reset your Talko password.
Open this link to choose a new password (valid for 30 minutes):

${url}

If you didn't request this, you can safely ignore this email.

— Talko`;

  const html = `<!doctype html>
<html><body style="margin:0;background:#f4f5fa;font-family:Segoe UI,Roboto,Arial,sans-serif;color:#0f1222">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:20px;padding:32px;border:1px solid #e3e6ef">
        <tr><td>
          <div style="font-size:22px;font-weight:700;color:#5250d6">Talko</div>
          <h1 style="font-size:20px;margin:24px 0 8px">Reset your password</h1>
          <p style="font-size:15px;line-height:1.6;color:#5d6478;margin:0 0 24px">
            Hi ${safeName}, we received a request to reset your password. This link is valid for 30 minutes.
          </p>
          <a href="${url}" style="display:inline-block;background:#5250d6;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:12px">Choose a new password</a>
          <p style="font-size:13px;line-height:1.6;color:#5d6478;margin:24px 0 0">
            Button not working? Copy this link:<br><span style="word-break:break-all;color:#5250d6">${url}</span>
          </p>
          <p style="font-size:13px;color:#5d6478;margin:24px 0 0">If you didn't request this, just ignore this email.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  try {
    await getTransporter().sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to,
      subject: "Reset your Talko password",
      text,
      html,
    });
    return true;
  } catch (error) {
    // Mail fail hua to bhi user ko generic message hi jaayega (enumeration se bachav)
    console.error(`[mail] Reset email send failed: ${error.message}`);
    return false;
  }
};
