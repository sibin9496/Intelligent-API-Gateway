import nodemailer from 'nodemailer';

/**
 * Send an email using SMTP
 * @param {Object} options - { email, subject, message, html }
 */
export const sendEmail = async (options) => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || user.includes('your-email')) {
    throw new Error('SMTP configuration missing or invalid. Check EMAIL_USER in .env.');
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || process.env.SMTP_PORT || 587,
    secure: process.env.EMAIL_PORT == 465 || process.env.SMTP_PORT == 465, // true for 465, false for others
    auth: { user, pass },
  });

  const message = {
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL || user}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html,
  };

  console.log(`Sending OTP to: ${options.email}`);
  const info = await transporter.sendMail(message);

  console.log(`📧 Direct Network Message dispatched for ${options.email} - success`);
  return info;
};

/**
 * Get Welcome Email Template
 */
export const getWelcomeTemplate = (username) => {
  return `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #5b4bdb; text-align: center;">Welcome to Intelligent API Gateway!</h2>
      <p>Hi <strong>${username}</strong>,</p>
      <p>Thank you for registering with us. We're excited to have you on board!</p>
      <p>Our platform provides secure, intelligent, and real-time monitoring for all your API requests.</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${process.env.FRONTEND_URL}/dashboard" style="background-color: #5b4bdb; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Go to Dashboard</a>
      </div>
      <p>If you have any questions, feel free to contact our support team.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="font-size: 12px; color: #888; text-align: center;">&copy; 2026 Intelligent API Gateway. All rights reserved.</p>
    </div>
  `;
};

/**
 * Get OTP Email Template
 */
export const getOTPTemplate = (otp) => {
  return `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #5b4bdb; text-align: center;">Verification Code</h2>
      <p>Your verification code is:</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; color: #5b4bdb; letter-spacing: 5px; background: #f4f4ff; padding: 15px 30px; border-radius: 8px;">${otp}</span>
      </div>
      <p>This code will expire in ${process.env.OTP_EXPIRE || 10} minutes.</p>
      <p>If you didn't request this code, please ignore this email.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="font-size: 12px; color: #888; text-align: center;">&copy; 2026 Intelligent API Gateway. All rights reserved.</p>
    </div>
  `;
};
