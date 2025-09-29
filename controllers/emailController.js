const nodemailer = require("nodemailer");

const sendEmail = async (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ error: "Email is required" });

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Thanks for requesting our brochure!",
    html: `
      <p>Hi there,</p>
      <p>Thanks for your interest in our yearly subscription plan. We'll send over the brochure shortly.</p>
      <p>Best regards,<br/>Team Kickoff</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ success: true, message: "Email sent successfully" });
  } catch (error) {
    console.error("Email error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { sendEmail };
