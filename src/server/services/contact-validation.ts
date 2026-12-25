export type ContactInput = { name: string; email: string; message: string; website: string };
export type ContactValidation = { ok: true; value: ContactInput } | { ok: false; error: string };

export function validateContact(input: unknown): ContactValidation {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, error: "Enter your name, email, and message." };
  const fields = input as Record<string, unknown>;
  if (["name", "email", "message"].some((key) => typeof fields[key] !== "string")) return { ok: false, error: "Enter your name, email, and message." };
  if (fields.website !== undefined && typeof fields.website !== "string") return { ok: false, error: "Invalid form submission." };
  const name = (fields.name as string).trim();
  const email = (fields.email as string).trim().toLowerCase();
  const message = (fields.message as string).trim();
  const website = (fields.website as string | undefined)?.trim() || "";
  if (!name || name.length > 100 || /[\u0000-\u001f\u007f]/.test(name)) return { ok: false, error: "Enter a name of up to 100 characters." };
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\u0000-\u001f\u007f]/.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (message.length < 10 || message.length > 5000 || /\u0000/.test(message)) return { ok: false, error: "Your message must contain 10 to 5,000 characters." };
  return { ok: true, value: { name, email, message, website } };
}
