const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: `"SmartFunds System" <${process.env.FROM_EMAIL}>`,
      to,
      subject,
      html,
    });

    console.log(`📧 Email sent: ${info.messageId}`);
    return true;
  } catch (err) {
    console.error(`❌ Email failed: ${err.message}`);
    return false;
  }
};

const expenseAssignedEmail = (userName, expenseTitle, amount, dueDate) => `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;background:#f9f9f9;border-radius:10px;overflow:hidden">
    <div style="background:#6c63ff;padding:28px 32px">
      <h1 style="color:#fff;margin:0;font-size:22px">💼 SmartFunds</h1>
      <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:13px">Expense Tracking System</p>
    </div>
    <div style="padding:32px">
      <h2 style="color:#1a1e2a;margin:0 0 16px">New Expense Assigned</h2>
      <p style="color:#555;line-height:1.6">Hi <strong>${userName}</strong>,</p>
      <p style="color:#555;line-height:1.6">A new expense has been assigned to you:</p>
      <div style="background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin:20px 0">
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <tr><td style="color:#888;padding:6px 0">Expense</td><td style="font-weight:600;color:#1a1e2a">${expenseTitle}</td></tr>
          <tr><td style="color:#888;padding:6px 0">Amount</td><td style="font-weight:600;color:#6c63ff">₹${Number(amount).toLocaleString('en-IN')}</td></tr>
          <tr><td style="color:#888;padding:6px 0">Due Date</td><td style="font-weight:600;color:#f59e0b">${new Date(dueDate).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</td></tr>
        </table>
      </div>
      <a href="${process.env.CLIENT_URL}/expenses" style="display:inline-block;background:#6c63ff;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px">View Expense →</a>
    </div>
    <div style="background:#f3f4f6;padding:16px 32px;text-align:center">
      <p style="color:#999;font-size:12px;margin:0">SmartFunds Expense Tracking System · Auto-generated notification</p>
    </div>
  </div>
`;

module.exports = { sendEmail, expenseAssignedEmail };
