import "server-only";
import { site } from "@/config/site";
import { getHomeContent } from "@/server/services/home-content";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export async function notifyNewContact(messageId: string, contact: { name: string; email: string; message: string }, adminUrl?: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = process.env.CONTACT_NOTIFICATION_EMAIL?.trim();
  const sender = process.env.CONTACT_NOTIFICATION_FROM?.trim() || "Portfolio <onboarding@resend.dev>";
  if (!apiKey || !recipient) return false;
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(recipient) || /[\r\n]/.test(sender)) {
    console.error("Contact email notification configuration is invalid.");
    return false;
  }
  const name = escapeHtml(contact.name);
  const email = escapeHtml(contact.email);
  const message = escapeHtml(contact.message).replace(/\n/g, "<br>");
  let links: { label: string; href: string }[] = [];
  try {
    const shared = await getHomeContent();
    links = [
      { label: "LinkedIn", href: shared.footerLinkedIn },
      { label: "GitHub", href: shared.footerGitHub },
      { label: "X", href: shared.footerX },
    ].filter((link) => /^https:\/\//.test(link.href || ""));
  } catch {}
  const received = new Date().toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Karachi" });
  const host = site.isConfigured ? new URL(site.url).hostname.replace(/^www\./, "") : "";
  const sans = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const serif = "Georgia,'Times New Roman',Times,serif";
  const ink = "#16181d";
  const muted = "#6f7380";
  const faint = "#a3a6b0";
  const rule = "#ebebe8";
  const accent = "#ff5a36";
  const firstName = escapeHtml(contact.name.trim().split(/\s+/)[0] || "them");
  const words = contact.message.trim().split(/\s+/).filter(Boolean).length;
  const replyHref = `mailto:${email}?subject=${encodeURIComponent("Re: your message")}`;
  const logo = site.isConfigured
    ? `<img src="${site.url}/images/email/wordmark.gif" width="140" height="36" alt="${escapeHtml(site.brand)}" style="display:block;border:0;outline:none;height:36px;width:140px;">`
    : `<span style="font-family:${sans};font-size:24px;font-weight:800;letter-spacing:-0.5px;color:${ink};">${escapeHtml(site.brand.replace(/\.$/, ""))}<span style="color:${accent};">.</span></span>`;
  const meta = (label: string, value: string) => `<td valign="top" style="padding:0 24px 0 0;"><div style="font-family:${sans};font-size:11px;letter-spacing:0.8px;text-transform:uppercase;color:${faint};padding-bottom:4px;">${label}</div><div style="font-family:${sans};font-size:14px;color:${ink};word-break:break-word;">${value}</div></td>`;
  const footerLinks = [...(host ? [{ label: host, href: site.url }] : []), ...links]
    .map((link) => `<a href="${escapeHtml(link.href)}" style="color:${muted};text-decoration:none;">${escapeHtml(link.label)}</a>`)
    .join(`<span style="color:${faint};">&nbsp;&nbsp;&middot;&nbsp;&nbsp;</span>`);
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><title>Message from ${name}</title>
<style>@media (max-width:600px){.px{padding-left:24px!important;padding-right:24px!important}.quote{font-size:19px!important}.meta td{display:block!important;padding:0 0 14px!important}}</style></head>
<body style="margin:0;padding:0;background:#f4f3ef;-webkit-font-smoothing:antialiased;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(contact.message.slice(0, 140))}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f3ef;">
<tr><td align="center" style="padding:48px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;">
  <tr><td class="px" style="padding:0 40px 28px;">${logo}</td></tr>
  <tr><td style="background:#ffffff;border-radius:4px;border-top:3px solid ${ink};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td class="px" style="padding:36px 40px 0;font-family:${sans};font-size:13px;color:${muted};">
        <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${accent};vertical-align:middle;"></span>&nbsp;&nbsp;New message &middot; ${escapeHtml(received)}
      </td></tr>
      <tr><td class="px" style="padding:14px 40px 0;font-family:${sans};font-size:26px;line-height:1.25;font-weight:700;letter-spacing:-0.4px;color:${ink};">${firstName} wants to talk.</td></tr>
      <tr><td class="px" style="padding:28px 40px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td width="3" style="background:${ink};width:3px;font-size:0;line-height:0;">&nbsp;</td>
          <td class="quote" style="padding:2px 0 2px 22px;font-family:${serif};font-size:21px;line-height:1.55;color:${ink};word-break:break-word;overflow-wrap:anywhere;">${message}</td>
        </tr></table>
      </td></tr>
      <tr><td class="px" style="padding:32px 40px 0;">
        <table role="presentation" class="meta" cellpadding="0" cellspacing="0"><tr>
          ${meta("From", name)}
          ${meta("Email", `<a href="mailto:${email}" style="color:${ink};text-decoration:underline;text-decoration-color:${faint};">${email}</a>`)}
          ${meta("Length", `${words} word${words === 1 ? "" : "s"}`)}
        </tr></table>
      </td></tr>
      <tr><td class="px" style="padding:36px 40px 40px;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="background:${ink};border-radius:4px;"><a href="${replyHref}" style="display:inline-block;padding:14px 26px;font-family:${sans};font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">Reply to ${firstName}</a></td>
          ${adminUrl ? `<td style="padding-left:20px;font-family:${sans};font-size:14px;"><a href="${adminUrl}" style="color:${ink};text-decoration:none;border-bottom:1px solid ${faint};">Open inbox</a></td>` : ""}
        </tr></table>
      </td></tr>
    </table>
  </td></tr>
  <tr><td class="px" style="padding:32px 40px 0;font-family:${sans};">
    <div style="font-size:14px;font-weight:600;color:${ink};">${escapeHtml(site.name)}</div>
    <div style="font-size:13px;color:${muted};padding-top:2px;">${escapeHtml(site.role)} &middot; Lahore, Pakistan</div>
    ${footerLinks ? `<div style="font-size:13px;padding-top:14px;">${footerLinks}</div>` : ""}
    <div style="height:1px;background:#e2e1dc;margin:24px 0 16px;font-size:0;line-height:1px;">&nbsp;</div>
    <div style="font-size:12px;line-height:1.6;color:${faint};">Sent automatically from your portfolio contact form. Reply to this email and it goes straight to ${name}.</div>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
  const text = [`New portfolio inquiry from ${contact.name} <${contact.email}>`, "", contact.message, "", adminUrl ? `Read it here: ${adminUrl}` : "Open your portfolio admin inbox to read it."].join("\n");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `contact-notification-${messageId}`,
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: contact.email,
        subject: `New inquiry from ${contact.name}`,
        html,
        text,
      }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
      redirect: "error",
    });
    if (!response.ok) {
      console.error(`Contact email notification was rejected (HTTP ${response.status}). Check the email provider dashboard.`);
      return false;
    }
    return true;
  } catch {
    console.error("Contact email notification could not be sent. The inquiry remains saved in the admin inbox.");
    return false;
  }
}
