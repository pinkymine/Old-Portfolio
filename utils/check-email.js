// utils/check-email.js

/**
 * Validates email address using a comprehensive regex pattern
 * @param {string} email - The email address to validate
 * @returns {boolean} - True if email is valid, false otherwise
 */
export function isValidEmail(email) {
  // Return false for empty or non-string inputs
  if (!email || typeof email !== 'string') {
    return false;
  }

  // Trim whitespace
  email = email.trim();

  // Check basic length constraints
  if (email.length < 5 || email.length > 254) {
    return false;
  }

  // More comprehensive email regex
  // This pattern checks for:
  // - Valid characters before @
  // - Single @ symbol
  // - Valid domain structure
  // - Proper TLD format
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  // Test the regex
  if (!emailRegex.test(email)) {
    return false;
  }

  // Additional checks
  const parts = email.split('@');
  
  // Ensure exactly one @ symbol
  if (parts.length !== 2) {
    return false;
  }

  const [localPart, domainPart] = parts;

  // Check local part (before @)
  if (localPart.length === 0 || localPart.length > 64) {
    return false;
  }

  // Check domain part (after @)
  if (domainPart.length === 0 || domainPart.length > 255) {
    return false;
  }

  // Check for consecutive dots
  if (email.includes('..')) {
    return false;
  }

  // Check for dots at the beginning or end
  if (localPart.startsWith('.') || localPart.endsWith('.')) {
    return false;
  }

  // Check if domain has at least one dot
  if (!domainPart.includes('.')) {
    return false;
  }

  // Check domain parts
  const domainParts = domainPart.split('.');
  for (const part of domainParts) {
    if (part.length === 0 || part.length > 63) {
      return false;
    }
    // Domain parts should not start or end with hyphens
    if (part.startsWith('-') || part.endsWith('-')) {
      return false;
    }
  }

  return true;
}

/**
 * Additional utility function to normalize email
 * @param {string} email - The email address to normalize
 * @returns {string} - Normalized email address
 */
export function normalizeEmail(email) {
  if (!email || typeof email !== 'string') {
    return '';
  }

  return email.trim().toLowerCase();
}

/**
 * Check if email domain is from a common provider
 * @param {string} email - The email address to check
 * @returns {boolean} - True if from common provider
 */
export function isCommonEmailProvider(email) {
  if (!isValidEmail(email)) {
    return false;
  }

  const domain = email.split('@')[1].toLowerCase();
  const commonProviders = [
    'gmail.com',
    'yahoo.com',
    'hotmail.com',
    'outlook.com',
    'icloud.com',
    'protonmail.com',
    'aol.com',
    'mail.com',
    'yandex.com'
  ];

  return commonProviders.includes(domain);
}

/**
 * Suggest corrections for common email typos
 * @param {string} email - The email address to check
 * @returns {string|null} - Suggested correction or null
 */
export function suggestEmailCorrection(email) {
  if (!email || typeof email !== 'string') {
    return null;
  }

  const normalizedEmail = normalizeEmail(email);
  
  // Common domain typos
  const corrections = {
    'gmai.com': 'gmail.com',
    'gmial.com': 'gmail.com',
    'gmail.co': 'gmail.com',
    'yahooo.com': 'yahoo.com',
    'yaho.com': 'yahoo.com',
    'hotmai.com': 'hotmail.com',
    'hotmial.com': 'hotmail.com',
    'outlok.com': 'outlook.com',
    'outloook.com': 'outlook.com'
  };

  const parts = normalizedEmail.split('@');
  if (parts.length === 2) {
    const [localPart, domainPart] = parts;
    const correctedDomain = corrections[domainPart];
    
    if (correctedDomain) {
      return `${localPart}@${correctedDomain}`;
    }
  }

  return null;
}