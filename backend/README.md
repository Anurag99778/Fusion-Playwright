# Email Report Service

A Node.js backend service for sending Oracle HCM Fusion reports via email.

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Email Settings

Copy `.env.example` to `.env` and update with your email credentials:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
PORT=3000
```

#### Gmail Setup

1. Enable 2-Step Verification on your Google Account
2. Generate an **App Password** at: https://myaccount.google.com/apppasswords
3. Use the generated 16-character password in the `.env` file

#### Other Email Providers

- **Outlook/Office365**: Use your email and password, set `EMAIL_SERVICE=outlook`
- **Custom SMTP**: Update the transporter configuration in `backend/server.js`

### 3. Start the Backend Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm run server
```

The server will start on `http://localhost:3000`

## API Endpoints

### 1. Send Report from File Path

**POST** `/api/send-report`

Send an existing report file via email.

**Request Body:**
```json
{
  "filePath": "./downloads/report.xlsx",
  "toEmail": "recipient@example.com",
  "subject": "Oracle HCM Fusion Report",
  "message": "Please find the attached report"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email sent successfully",
  "messageId": "..."
}
```

### 2. Send Report with File Upload

**POST** `/api/send-report-file` (multipart/form-data)

Upload a file and send it via email.

**Form Fields:**
- `file`: The report file to attach
- `toEmail`: Recipient email address
- `subject`: (optional) Email subject
- `message`: (optional) Email body message

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/send-report-file \
  -F "file=@./downloads/report.xlsx" \
  -F "toEmail=recipient@example.com" \
  -F "subject=Oracle HCM Fusion Report" \
  -F "message=Please find attached the report"
```

### 3. Health Check

**GET** `/health`

Check if the email service is running.

**Response:**
```json
{
  "status": "ok"
}
```

## Using with Playwright Tests

### Step 1: Start the Backend Server

```bash
npm run server
```

(in a separate terminal)

### Step 2: Update Your Test

Import the email utility in your test:

```javascript
import { sendReportEmail } from '../lib/emailUtils.js';

// After downloading the report...
const filePath = `./downloads/${fileName}`;
await download.saveAs(filePath);

// Send the report via email
try {
  const result = await sendReportEmail(filePath, 'recipient@example.com', {
    subject: 'Oracle HCM Fusion Report',
    message: 'Please find the attached report'
  });
  console.log('✅ Email sent:', result.messageId);
} catch (error) {
  console.error('Email failed:', error.message);
}
```

### Step 3: Run Your Test

```bash
npm test
```

## Example: Complete Workflow

```javascript
import { test } from '@playwright/test';
import { sendReportEmail } from '../lib/emailUtils.js';

test('Download and Email Report', async ({ page }) => {
  // ... your test steps ...
  
  // Download report
  const download = await page.waitForEvent('download');
  const fileName = await download.suggestedFilename();
  const filePath = `./downloads/${fileName}`;
  await download.saveAs(filePath);
  
  // Send via email
  await sendReportEmail(filePath, 'team@example.com', {
    subject: `HCM Fusion Report - ${new Date().toLocaleDateString()}`,
    message: `Automated report execution at ${new Date().toLocaleTimeString()}`
  });
});
```

## Troubleshooting

### Email Not Sending

1. **Check Credentials**: Verify email and password in `.env`
2. **Gmail**: Use app-specific password, not regular password
3. **Firewall**: Ensure port 587 (SMTP) is not blocked
4. **Check Logs**: Review console output for error messages

### "File not found" Error

- Ensure the file path is correct
- Use absolute paths for reliability:
  ```javascript
  const path = require('path');
  const absolutePath = path.resolve('./downloads/report.xlsx');
  ```

### SMTP Connection Errors

- Try `EMAIL_SERVICE=outlook` if using Office365
- Check that 2-Step Verification is enabled (for Gmail)
- Ensure your network allows outbound SMTP connections

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `EMAIL_SERVICE` | Email provider | `gmail`, `outlook` |
| `EMAIL_USER` | Sender email address | `your-email@gmail.com` |
| `EMAIL_PASSWORD` | Email password or app-specific password | `abcd efgh ijkl mnop` |
| `PORT` | Backend server port | `3000` |

## Project Structure

```
fusion-playwright/
├── backend/
│   ├── server.js           # Main email service
│   ├── .env                # Email credentials (DO NOT commit)
│   └── .env.example        # Template for .env
├── lib/
│   ├── emailUtils.js       # Helper function for tests
│   └── ...
├── tests/
│   ├── downloadreport.spec.js
│   └── downloadreport-with-email.spec.js  # Example with email
├── package.json
└── README.md
```

## Security Notes

⚠️ **IMPORTANT:**
- Never commit `.env` file to version control
- Use app-specific passwords instead of regular passwords
- Restrict email access to specific recipients
- Consider using environment variables in CI/CD pipelines

## Support

For issues or feature requests, check the logs or review Nodemailer documentation:
https://nodemailer.com/
