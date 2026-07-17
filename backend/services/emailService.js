const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// Ensure email logs file exists for fallback visibility
const emailLogPath = path.join(__dirname, '../uploads/emails_sent.log');

// Setup Nodemailer transport
// Supports environmental configuration, falls back to a safe console/JSON logger for local testing
const getTransporter = () => {
  if (
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  ) {
    console.log("Configuring production SMTP email transporter...");
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    console.log("No SMTP credentials found in environmental variables. Initializing fallback local email logging...");
    // Fallback transporter that logs to stdout / JSON
    return nodemailer.createTransport({
      streamTransport: true,
      newline: 'windows',
    });
  }
};

const transporter = getTransporter();

/**
 * Sends a professional interview screening invitation to candidate.
 */
const sendInvitationEmail = async (candidateEmail, candidateName, jobTitle, matchedSkills = []) => {
  const companyName = process.env.COMPANY_NAME || "Search Engine Recruiting";
  
  const mailOptions = {
    from: `"${companyName}" <${process.env.SMTP_FROM || 'recruiting@searchengine.com'}>`,
    to: candidateEmail,
    subject: `Interview Invitation: ${jobTitle} Role`,
    text: `Hi ${candidateName},

We recently completed our AI-assisted resume screening process for the "${jobTitle}" position.

We are excited to let you know that your profile matched our role requirements exceptionally well, specifically highlighting your strengths in: ${matchedSkills.join(', ') || 'relevant frameworks'}.

We would love to invite you for an initial 20-minute video screening call to learn more about your background and share details about our projects.

Please let us know your availability over the next few days.

Best regards,
The Talent Acquisition Team
${companyName}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background-color: #f8fafc;">
        <h2 style="color: #4f46e5; margin-bottom: 20px;">Invitation to Interview</h2>
        <p>Hi <strong>${candidateName}</strong>,</p>
        <p>We recently completed our AI-assisted resume screening process for the <strong>"${jobTitle}"</strong> position.</p>
        <p>We are excited to let you know that your profile matched our role requirements exceptionally well, specifically highlighting your strengths in:</p>
        <p style="background-color: #e0e7ff; color: #4f46e5; padding: 10px 15px; border-radius: 6px; font-weight: bold; font-size: 13px; display: inline-block;">
          ${matchedSkills.slice(0, 5).join(', ') || 'Core engineering tools'}
        </p>
        <p>We would love to invite you for an initial 20-minute video screening call to learn more about your background and share details about our projects.</p>
        <p>Please let us know your availability over the next few days so we can coordinate a time.</p>
        <br />
        <p style="margin-bottom: 0;">Best regards,</p>
        <p style="font-weight: bold; color: #4f46e5; margin-top: 4px;">The Talent Acquisition Team</p>
        <p style="font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 20px;">
          Sent automatically by the ${companyName} Vetting Portal.
        </p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    
    // If fallback stream transport, log output to file so developers can inspect
    if (info.message) {
      const emailContent = `
========================================
TIMESTAMP: ${new Date().toISOString()}
TO: ${candidateEmail}
SUBJECT: ${mailOptions.subject}
----------------------------------------
${info.message.toString()}
========================================\n`;
      fs.appendFileSync(emailLogPath, emailContent);
      console.log(`[Email Service] Simulated email saved to logs: ${emailLogPath}`);
    } else {
      console.log(`[Email Service] Email sent successfully to: ${candidateEmail}. Message ID: ${info.messageId}`);
    }
    return { success: true, messageId: info.messageId || 'simulated-id' };
  } catch (error) {
    console.error("[Email Service] Failed to send email:", error);
    throw error;
  }
};

module.exports = { sendInvitationEmail };
