import nodemailer from "nodemailer";

export function sendLoginMail(to: string, name: string) {
  const { MAIL_USER, MAIL_PASS } = process.env;
  const isTest = process.env.NODE_ENV === "test" || process.env.VITEST === "true";

  // testlərdə və açar yoxdursa mail göndərmə
  if (!MAIL_USER || !MAIL_PASS || isTest) return;

  nodemailer
    .createTransport({ service: "gmail", auth: { user: MAIL_USER, pass: MAIL_PASS } })
    .sendMail({
      from: MAIL_USER,
      to,
      subject: "Charlotte Tilbury Clone: new sign in",
      text: `Hi ${name}, you just signed in.`,
    })
    .catch((err) => console.error("Mail error:", err.message)); // mail getməsə də login işləsin
}