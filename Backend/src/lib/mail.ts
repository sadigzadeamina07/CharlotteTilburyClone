import nodemailer from "nodemailer";

export function sendLoginMail(to: string, name: string) {
  const { MAIL_USER, MAIL_PASS } = process.env;
if (!MAIL_USER || !MAIL_PASS || process.env.NODE_ENV === "test") {
  console.log("Mail skipped:", { hasUser: !!MAIL_USER, hasPass: !!MAIL_PASS, env: process.env.NODE_ENV });
  return;
}

  nodemailer
    .createTransport({ service: "gmail", auth: { user: MAIL_USER, pass: MAIL_PASS } })
    .sendMail({ from: MAIL_USER, to, subject: "GlowBag: new sign in", text: `Hi ${name}, you just signed in.` })
    .catch((err) => console.error("Mail error:", err.message)); // mail getməsə də login işləsin
}