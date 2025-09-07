const nodemailer = require('nodemailer');

async function createTransporter() {
  // For development, you can use Ethereal email (nodemailer createTestAccount)
  if (process.env.EMAIL_HOST === 'ethereal') {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
}

async function sendEmail(to, subject, html) {
  const transporter = await createTransporter();
  const info = await transporter.sendMail({
    from: `"Talent Mapper" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  });

  // For Ethereal or debugging, you might want the preview URL
  if (nodemailer.getTestMessageUrl(info)) {
    console.log('Preview URL: ' + nodemailer.getTestMessageUrl(info));
    return { info, previewUrl: nodemailer.getTestMessageUrl(info) };
  }
  return { info };
}

module.exports = { sendEmail };
