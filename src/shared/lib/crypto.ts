/**
 * Cryptographic utilities for the Durak online game
 * Provides password hashing, validation, and verification functions
 */

import bcrypt from 'bcryptjs';

/**
 * Hash configuration constants
 */
export const HASH_CONFIG = {
  SALT_ROUNDS: 12,
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
} as const;

/**
 * Password validation rules interface
 */
export interface PasswordValidationRules {
  minLength: number;
  maxLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
}

/**
 * Default password validation rules
 */
export const DEFAULT_PASSWORD_RULES: PasswordValidationRules = {
  minLength: HASH_CONFIG.MIN_PASSWORD_LENGTH,
  maxLength: HASH_CONFIG.MAX_PASSWORD_LENGTH,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
};

/**
 * Password validation result interface
 */
export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Hash a plain text password using bcrypt
 * @param password - The plain text password to hash
 * @param saltRounds - Number of salt rounds (default: 12)
 * @returns Promise<string> - The hashed password
 * @throws Error if password is invalid or hashing fails
 */
export async function hashPassword(
  password: string,
  saltRounds: number = HASH_CONFIG.SALT_ROUNDS
): Promise<string> {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  if (password.length < HASH_CONFIG.MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${HASH_CONFIG.MIN_PASSWORD_LENGTH} characters long`);
  }

  if (password.length > HASH_CONFIG.MAX_PASSWORD_LENGTH) {
    throw new Error(`Password must be no more than ${HASH_CONFIG.MAX_PASSWORD_LENGTH} characters long`);
  }

  try {
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    return hashedPassword;
  } catch (error) {
    throw new Error(`Failed to hash password: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Verify a plain text password against a hashed password
 * @param password - The plain text password to verify
 * @param hashedPassword - The hashed password to compare against
 * @returns Promise<boolean> - True if password matches, false otherwise
 */
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  if (!hashedPassword || typeof hashedPassword !== 'string') {
    throw new Error('Hashed password must be a non-empty string');
  }

  try {
    const isValid = await bcrypt.compare(password, hashedPassword);
    return isValid;
  } catch (error) {
    throw new Error(`Failed to verify password: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Validate a password against the given rules
 * @param password - The password to validate
 * @param rules - The validation rules to apply (default: DEFAULT_PASSWORD_RULES)
 * @returns PasswordValidationResult - Validation result with errors and warnings
 */
export function validatePassword(
  password: string,
  rules: PasswordValidationRules = DEFAULT_PASSWORD_RULES
): PasswordValidationResult {
  const result: PasswordValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
  };

  if (!password || typeof password !== 'string') {
    result.isValid = false;
    result.errors.push('Password must be a non-empty string');
    return result;
  }

  // Check minimum length
  if (password.length < rules.minLength) {
    result.isValid = false;
    result.errors.push(`Password must be at least ${rules.minLength} characters long`);
  }

  // Check maximum length
  if (password.length > rules.maxLength) {
    result.isValid = false;
    result.errors.push(`Password must be no more than ${rules.maxLength} characters long`);
  }

  // Check for uppercase letters
  if (rules.requireUppercase && !/[A-Z]/.test(password)) {
    result.isValid = false;
    result.errors.push('Password must contain at least one uppercase letter');
  }

  // Check for lowercase letters
  if (rules.requireLowercase && !/[a-z]/.test(password)) {
    result.isValid = false;
    result.errors.push('Password must contain at least one lowercase letter');
  }

  // Check for numbers
  if (rules.requireNumbers && !/\d/.test(password)) {
    result.isValid = false;
    result.errors.push('Password must contain at least one number');
  }

  // Check for special characters
  if (rules.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    result.isValid = false;
    result.errors.push('Password must contain at least one special character');
  }

  // Check for common weak patterns
  if (password.toLowerCase().includes('password')) {
    result.warnings.push('Avoid using "password" in your password');
  }

  if (/(.)\1{2,}/.test(password)) {
    result.warnings.push('Avoid repeating characters');
  }

  if (/123456|abcdef|qwerty/i.test(password)) {
    result.warnings.push('Avoid common sequences');
  }

  return result;
}

/**
 * Generate a random password that meets the validation criteria
 * @param length - Length of the password to generate (default: 12)
 * @param rules - Validation rules to apply (default: DEFAULT_PASSWORD_RULES)
 * @returns string - Generated password
 */
export function generateSecurePassword(
  length: number = 12,
  rules: PasswordValidationRules = DEFAULT_PASSWORD_RULES
): string {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const specialChars = '!@#$%^&*()_+-=[]{}|;\':",./<>?';

  let validChars = lowercase;

  if (rules.requireUppercase) {
    validChars += uppercase;
  }

  if (rules.requireNumbers) {
    validChars += numbers;
  }

  if (rules.requireSpecialChars) {
    validChars += specialChars;
  }

  let password = '';

  // Ensure at least one character from each required category
  if (rules.requireLowercase) {
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
  }

  if (rules.requireUppercase) {
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
  }

  if (rules.requireNumbers) {
    password += numbers[Math.floor(Math.random() * numbers.length)];
  }

  if (rules.requireSpecialChars) {
    password += specialChars[Math.floor(Math.random() * specialChars.length)];
  }

  // Fill the rest with random characters
  for (let i = password.length; i < length; i++) {
    password += validChars[Math.floor(Math.random() * validChars.length)];
  }

  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

/**
 * Check if a password has been compromised (placeholder for future implementation)
 * @param password - The password to check
 * @returns Promise<boolean> - True if password is compromised
 */
export async function isPasswordCompromised(password: string): Promise<boolean> {
  // This is a placeholder for future implementation
  // In a real application, you would check against services like HaveIBeenPwned
  return false;
}

/**
 * Sanitize password for logging (remove sensitive information)
 * @param password - The password to sanitize
 * @returns string - Sanitized password representation
 */
export function sanitizePasswordForLogging(password: string): string {
  if (!password) return '[empty]';
  if (password.length <= 2) return '[short]';
  return `${password.substring(0, 1)}***${password.substring(password.length - 1)}`;
}