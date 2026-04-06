const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendBookingConfirmation = async ({ studentEmail, studentName, facultyName, appointmentId, date, startTime, endTime, purpose }) => {
  if (!process.env.SMTP_USER) return; // Skip if not configured

  const transporter = createTransporter();
  const formattedDate = new Date(date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f0f4ff; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
        <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); padding: 40px 30px; text-align: center;">
          <h1 style="color: #e94560; margin: 0; font-size: 28px; letter-spacing: 2px;">APPOINTMENT CONFIRMED</h1>
          <p style="color: #a0aec0; margin: 8px 0 0;">Faculty Office Hours Booking System</p>
        </div>
        <div style="padding: 35px 30px;">
          <p style="color: #2d3748; font-size: 16px;">Dear <strong>${studentName}</strong>,</p>
          <p style="color: #4a5568;">Your appointment has been successfully booked. Here are the details:</p>
          <div style="background: #f7fafc; border-left: 4px solid #e94560; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 8px 0; color: #718096; width: 140px;">Appointment ID</td><td style="padding: 8px 0; color: #2d3748; font-weight: 600; font-size: 13px;">${appointmentId}</td></tr>
              <tr><td style="padding: 8px 0; color: #718096;">Faculty</td><td style="padding: 8px 0; color: #2d3748; font-weight: 600;">${facultyName}</td></tr>
              <tr><td style="padding: 8px 0; color: #718096;">Date</td><td style="padding: 8px 0; color: #2d3748; font-weight: 600;">${formattedDate}</td></tr>
              <tr><td style="padding: 8px 0; color: #718096;">Time</td><td style="padding: 8px 0; color: #2d3748; font-weight: 600;">${startTime} – ${endTime}</td></tr>
              <tr><td style="padding: 8px 0; color: #718096;">Purpose</td><td style="padding: 8px 0; color: #2d3748;">${purpose}</td></tr>
            </table>
          </div>
          <p style="color: #4a5568; font-size: 14px;">Please arrive on time. If you need to cancel, please do so at least 30 minutes before the appointment.</p>
        </div>
        <div style="background: #f7fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="color: #a0aec0; font-size: 12px; margin: 0;">This is an automated message. Do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"Faculty Booking System" <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
    to: studentEmail,
    subject: `✅ Appointment Confirmed – ${formattedDate} at ${startTime}`,
    html,
  });
};

const sendCancellationEmail = async ({ studentEmail, studentName, date, startTime }) => {
  if (!process.env.SMTP_USER) return;

  const transporter = createTransporter();
  const formattedDate = new Date(date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f0f4ff; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
        <div style="background: linear-gradient(135deg, #1a1a2e 0%, #742a2a 100%); padding: 40px 30px; text-align: center;">
          <h1 style="color: #feb2b2; margin: 0; font-size: 28px; letter-spacing: 2px;">APPOINTMENT CANCELLED</h1>
          <p style="color: #a0aec0; margin: 8px 0 0;">Faculty Office Hours Booking System</p>
        </div>
        <div style="padding: 35px 30px;">
          <p style="color: #2d3748; font-size: 16px;">Dear <strong>${studentName}</strong>,</p>
          <p style="color: #4a5568;">Your appointment on <strong>${formattedDate}</strong> at <strong>${startTime}</strong> has been cancelled.</p>
          <p style="color: #4a5568;">You can book another available slot at your convenience.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"Faculty Booking System" <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
    to: studentEmail,
    subject: `❌ Appointment Cancelled – ${formattedDate}`,
    html,
  });
};

module.exports = { sendBookingConfirmation, sendCancellationEmail };
