import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

/*
 * Contact form API route — sends an email via Gmail SMTP using an app password.
 *
 * Required env variables:
 *   GMAIL_USER          your Gmail address, e.g. you@gmail.com
 *   GMAIL_APP_PASSWORD  a 16-character app password
 *
 * To create an app password:
 *   1. Turn on 2-Step Verification for the Google account.
 *   2. Go to https://myaccount.google.com/apppasswords
 *   3. Create a password (any name, e.g. "Website contact form") and copy it.
 */

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 },
      );
    }

    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;
    if (!user || !pass) {
      throw new Error("GMAIL_USER or GMAIL_APP_PASSWORD is not set.");
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: user,
      to: user,
      replyTo: { name: String(name), address: String(email) },
      subject: `New lesson inquiry from ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        "",
        "Message:",
        message,
      ].join("\n"),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 },
    );
  }
}
