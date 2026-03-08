/**
 * Test Configuration Helper
 * Loads test credentials and URLs from environment variables
 */

export function getTestConfig() {
  const config = {
    username: process.env.TEST_USERNAME || 'wendy.flynn',
    password: process.env.TEST_PASSWORD || 'Welcome@123',
    baseUrl: process.env.TEST_BASE_URL || 'https://dabpqy.ds-fa.oraclepdemos.com/',
    requisitionUrl: process.env.TEST_REQUISITION_URL || 'https://dabpqy.ds-fa.oraclepdemos.com/fscmUI/redwood/recruiting-hiring/requisition/create',
  };

  console.log(`
  ================================
  Test Configuration Loaded
  ================================
  Base URL: ${config.baseUrl}
  Username: ${config.username}
  (Password is masked for security)
  ================================
  `);

  return config;
}

export default getTestConfig;
