export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate an email address with optional focus state.
 * Returns an error message string when invalid, otherwise null.
 */
export function validateEmail(email: string, touched: boolean): string | null {
  if (!touched) return null;
  if (email.trim() === '') return 'Field cannot be empty';
  if (!emailRegex.test(email)) return 'Enter a valid email address';
  return null;
}

/**
 * Validate a name field.
 */
export function validateName(name: string, touched: boolean): string | null {
  if (!touched) return null;
  if (name.trim() === '') return 'Field cannot be empty';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  return null;
}

type PasswordValidation = {
  length: boolean;
  uppercase: boolean;
  lowercase: boolean;
  number: boolean;
  special: boolean;
};

/**
 * Get password validation object.
 */
export function getPasswordValidation(password: string): PasswordValidation {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

// Added password validation using the getPasswordValidation utility.
export function validatePassword(password: string): string | null {
  const validation = getPasswordValidation(password);
  if (!validation.length) return 'Password must be at least 8 characters';
  if (!validation.uppercase) return 'Password must contain an uppercase letter';
  if (!validation.lowercase) return 'Password must contain a lowercase letter';
  if (!validation.number) return 'Password must contain a number';
  if (!validation.special) return 'Password must contain a special character';
  return null;
}
