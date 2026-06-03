const path = require('path');
const dotenv = require('dotenv');
const nodemailer = require('nodemailer');

// Load environment variables from the root .env file
dotenv.config({ path: path.join(__dirname, '.env') });

const smtpUser = (process.env.EMAIL_USER || process.env.SMTP_USER || "mbktechnology8@gmail.com").trim();
const smtpPass = (process.env.EMAIL_PASS || process.env.SMTP_PASS || "lydf lkxq baue icfm").replace(/\s+/g, "");

const isGmail = smtpUser.endsWith("@gmail.com") || (process.env.SMTP_HOST && process.env.SMTP_HOST.includes("gmail"));

let transporter;
if (isGmail) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
} else {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
}

console.log("Direct SMTP test running...");
console.log("Using credentials:", {
  user: smtpUser,
  service: isGmail ? "gmail" : "custom host",
  passLength: smtpPass ? smtpPass.length : 0
});

transporter.verify(function (error, success) {
  if (error) {
    console.error("❌ SMTP verification failed:");
    console.error(error);
  } else {
    console.log("✅ SMTP Ready");
  }
  process.exit(0);
});
