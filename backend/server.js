const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
// Load .env from the backend directory explicitly so dotenv works
// even when the server is started from the repo root (npm run server).
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Log whether key env vars were loaded (avoid printing secrets)
console.log('Loaded env from:', path.join(__dirname, '.env'));
console.log('EMAIL_USER present:', !!process.env.EMAIL_USER);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Configure Nodemailer transporter
let transporter;
if (process.env.EMAIL_HOST) {
  // Custom SMTP server configuration (host/port/secure)
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    secure: (process.env.EMAIL_SECURE === 'true'), // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
} else {
  // Use named service (like 'gmail')
  transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD, // Use app-specific password for Gmail
    },
  });
}

// Verify transporter connection
transporter.verify((error, success) => {
  if (error) {
    console.error('Email transporter error:', error);
    if (error && error.code === 'EAUTH') {
      console.error('Authentication failed: check EMAIL_USER and EMAIL_PASSWORD (use an app-specific password for Gmail).');
    }
    if (error && error.code === 'ENOTFOUND') {
      console.error('SMTP host not found: check EMAIL_HOST and network connectivity.');
    }
  } else {
    console.log('✅ Email service ready');
  }
});

/**
 * POST /api/send-report
 * Send a report file via email
 * 
 * Body:
 * {
 *   "filePath": "./downloads/report.xlsx",
 *   "toEmail": "recipient@example.com",
 *   "subject": "Oracle HCM Fusion Report",
 *   "message": "Please find the attached report"
 * }
 */
app.post('/api/send-report', async (req, res) => {
  try {
    let { filePath, toEmail, subject, message } = req.body;
    // Resolve to absolute path to avoid working-directory issues
    try {
      filePath = path.resolve(filePath);
    } catch (e) {
      return res.status(400).json({ success: false, error: 'Invalid file path' });
    }

    // Validate required fields
    if (!filePath || !toEmail) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: filePath and toEmail',
      });
    }

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: `File not found: ${filePath}`,
      });
    }

    // Prepare email options
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: toEmail,
      subject: subject || 'Oracle HCM Fusion Report',
      html: `
        <p>${message || 'Please find the attached report.'}</p>
        <br>
        <p>Best regards,<br>
        Automation Team</p>
      `,
      attachments: [
        {
          filename: path.basename(filePath),
          path: filePath,
        },
      ],
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ Email sent successfully: ${info.response}`);

    res.status(200).json({
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId,
    });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/send-report-file
 * Send a report file via email using form-data with file upload
 */
app.post('/api/send-report-file', upload.single('file'), async (req, res) => {
  try {
    const { toEmail, subject, message } = req.body;

    if (!toEmail || !req.file) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: toEmail and file',
      });
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: toEmail,
      subject: subject || 'Oracle HCM Fusion Report',
      html: `
        <p>${message || 'Please find the attached report.'}</p>
        <br>
        <p>Best regards,<br>
        Automation Team</p>
      `,
      attachments: [
        {
          filename: req.file.originalname,
          path: req.file.path,
        },
      ],
    };

    const info = await transporter.sendMail(mailOptions);

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    console.log(`✅ Email sent successfully: ${info.response}`);

    res.status(200).json({
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId,
    });
  } catch (error) {
    console.error('Error sending email:', error);
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /health
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Email service running on http://localhost:${PORT}`);
});
