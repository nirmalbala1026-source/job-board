const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  try {
    // Create reusable transporter object using the default SMTP transport
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USERNAME, // Your email address
        pass: process.env.EMAIL_PASSWORD  // Your email password or app password
      }
    });

    // Define email options
    const mailOptions = {
      from: process.env.EMAIL_USERNAME || 'noreply@jobboard.com',
      to: options.email,
      subject: options.subject,
      html: options.html
    };

    // Send email
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Email could not be sent');
  }
};

module.exports = sendEmail;