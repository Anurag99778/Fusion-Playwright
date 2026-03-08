/**
 * Email utility for sending reports
 * This helper simplifies sending emails from Playwright tests
 */

const EMAIL_API_URL = process.env.EMAIL_API_URL || 'http://localhost:3000';

/**
 * Send a report file via email
 * @param {string} filePath - Path to the file to send
 * @param {string} toEmail - Recipient email address
 * @param {object} options - Additional options
 * @param {string} options.subject - Email subject
 * @param {string} options.message - Email body message
 * @param {number} options.timeout - Timeout in ms (default: 10000)
 * @returns {Promise<object>} - Email send response
 */
async function sendReportEmail(filePath, toEmail, options = {}) {
  const {
    subject = 'Oracle HCM Fusion Report',
    message = 'Please find the attached report.',
    timeout = 10000,
  } = options;

  try {
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(`${EMAIL_API_URL}/api/send-report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        filePath,
        toEmail,
        subject,
        message,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to send email');
    }

    return result;
  } catch (error) {
    if (error.name === 'AbortError') {
      const err = new Error(
        `Email service timeout (${timeout}ms). Make sure backend server is running: npm run server`
      );
      console.error('Error sending report email:', err.message);
      throw err;
    }
    if (error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')) {
      const err = new Error(
        `Cannot connect to email service at ${EMAIL_API_URL}. Start the backend with: npm run server`
      );
      console.error('Error sending report email:', err.message);
      throw err;
    }
    console.error('Error sending report email:', error.message);
    throw error;
  }
}

module.exports = { sendReportEmail };
