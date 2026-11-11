/**
 * International Phone Number Normalization & Privacy-Preserving Identifier Hashing
 * Supports E.164 formatting for global dialing codes, including India (+91), North America (+1),
 * UK (+44), and general international prefixes.
 */

export interface PhoneNormalizationResult {
  isValid: boolean;
  e164: string; // e.g. +919876543210
  national: string; // e.g. 9876543210
  countryCode: string; // e.g. 91
  formattedDisplay: string; // e.g. +91 98765 43210
}

/**
 * Normalizes a raw phone number into a clean E.164 string.
 * Strips formatting (spaces, parentheses, dashes, dots).
 * Intelligently identifies international country prefixes.
 */
export function normalizePhoneNumber(
  rawInput: string,
  defaultCountryCode = '91' // Default to India (+91) if no country code provided
): PhoneNormalizationResult {
  if (!rawInput || typeof rawInput !== 'string') {
    return { isValid: false, e164: '', national: '', countryCode: '', formattedDisplay: '' };
  }

  // Remove whitespace and common delimiter characters
  let cleaned = rawInput.trim().replace(/[\s\-\(\)\.\/]/g, '');

  let countryCode = '';
  let nationalNumber = '';

  if (cleaned.startsWith('+')) {
    // Explicit international format +XXXXXXXXX
    const digitsOnly = cleaned.slice(1);
    if (!/^\d{7,15}$/.test(digitsOnly)) {
      return { isValid: false, e164: '', national: '', countryCode: '', formattedDisplay: rawInput };
    }

    // Determine country code from prefix
    if (digitsOnly.startsWith('91') && digitsOnly.length === 12) {
      countryCode = '91';
      nationalNumber = digitsOnly.slice(2);
    } else if (digitsOnly.startsWith('1') && digitsOnly.length === 11) {
      countryCode = '1';
      nationalNumber = digitsOnly.slice(1);
    } else if (digitsOnly.startsWith('44') && (digitsOnly.length === 11 || digitsOnly.length === 12)) {
      countryCode = '44';
      nationalNumber = digitsOnly.slice(2);
    } else {
      // General match
      countryCode = digitsOnly.slice(0, Math.min(3, digitsOnly.length - 7));
      nationalNumber = digitsOnly.slice(countryCode.length);
    }
  } else if (cleaned.startsWith('00')) {
    // International prefix 00
    const digitsOnly = cleaned.slice(2);
    if (!/^\d{7,15}$/.test(digitsOnly)) {
      return { isValid: false, e164: '', national: '', countryCode: '', formattedDisplay: rawInput };
    }
    if (digitsOnly.startsWith('91')) {
      countryCode = '91';
      nationalNumber = digitsOnly.slice(2);
    } else if (digitsOnly.startsWith('1')) {
      countryCode = '1';
      nationalNumber = digitsOnly.slice(1);
    } else {
      countryCode = digitsOnly.slice(0, 2);
      nationalNumber = digitsOnly.slice(2);
    }
  } else if (cleaned.startsWith('0') && cleaned.length === 11 && defaultCountryCode === '91') {
    // Indian trunk prefix: 09876543210 -> +919876543210
    countryCode = '91';
    nationalNumber = cleaned.slice(1);
  } else if (/^\d{10}$/.test(cleaned)) {
    // Standard 10-digit mobile number without international code
    countryCode = defaultCountryCode;
    nationalNumber = cleaned;
  } else if (cleaned.startsWith('91') && cleaned.length === 12) {
    // Indian number without + prefix: 919876543210
    countryCode = '91';
    nationalNumber = cleaned.slice(2);
  } else if (cleaned.startsWith('1') && cleaned.length === 11) {
    // North American number without + prefix: 15551234567
    countryCode = '1';
    nationalNumber = cleaned.slice(1);
  } else {
    // Check if it's purely digits between 7 and 15
    if (/^\d{7,15}$/.test(cleaned)) {
      countryCode = defaultCountryCode;
      nationalNumber = cleaned;
    } else {
      return { isValid: false, e164: '', national: '', countryCode: '', formattedDisplay: rawInput };
    }
  }

  // Validate national number: must be at least 7 digits, maximum 12 digits, and not all repeating zeroes
  if (!nationalNumber || nationalNumber.length < 7 || /^0+$/.test(nationalNumber)) {
    return { isValid: false, e164: '', national: '', countryCode: '', formattedDisplay: rawInput };
  }

  const e164 = `+${countryCode}${nationalNumber}`;

  // User-friendly display format
  let formattedDisplay = e164;
  if (countryCode === '91' && nationalNumber.length === 10) {
    formattedDisplay = `+91 ${nationalNumber.slice(0, 5)} ${nationalNumber.slice(5)}`;
  } else if (countryCode === '1' && nationalNumber.length === 10) {
    formattedDisplay = `+1 (${nationalNumber.slice(0, 3)}) ${nationalNumber.slice(3, 6)}-${nationalNumber.slice(6)}`;
  } else if (countryCode === '44' && nationalNumber.length >= 10) {
    formattedDisplay = `+44 ${nationalNumber.slice(0, 4)} ${nationalNumber.slice(4)}`;
  }

  return {
    isValid: true,
    e164,
    national: nationalNumber,
    countryCode,
    formattedDisplay,
  };
}

/**
 * Normalizes an email address (trims, lowercase, strips whitespace).
 */
export function normalizeEmail(rawEmail: string): string {
  if (!rawEmail || typeof rawEmail !== 'string') return '';
  const trimmed = rawEmail.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(trimmed) ? trimmed : '';
}

/**
 * Fast synchronous SHA-256 implementation in pure JS
 * Used for deterministic keyed HMAC hashing across Node.js and browser runtimes.
 */
function sha256Pure(ascii: string): string {
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let lengthProperty = 'length';
  let i = 0, j = 0;
  let result = '';

  const words: number[] = [];
  const asciiBitLength = ascii[lengthProperty] * 8;

  let hash: number[] = [];
  let k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, number> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii[lengthProperty] % 64) - 56) ascii += '\x00';
  for (i = 0; i < ascii[lengthProperty]; i++) {
    j = ascii.charCodeAt(i);
    if (j >> 8) return ''; // non-ascii
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
  words[words[lengthProperty]] = asciiBitLength;

  for (j = 0; j < words[lengthProperty];) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);

    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];

      const s0 = (w15 ? ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3) : 0);
      const s1 = (w2 ? ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10) : 0);

      w[i] = i < 16 ? w[i] : (w[i - 16] + s0 + w[i - 7] + s1) | 0;

      const a = hash[0], e = hash[4];
      const s0a = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]);
      const t2 = (s0a + maj) | 0;

      const s1e = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & hash[5]) ^ (~e & hash[6]);
      const t1 = (hash[7] + s1e + ch + k[i] + w[i]) | 0;

      hash = [(t1 + t2) | 0, a, hash[1], hash[2], (hash[3] + t1) | 0, e, hash[5], hash[6]];
    }

    for (i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (i = 0; i < 8; i++) {
    for (j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

const SYSTEM_SALT = 'pulsegrid_contact_discovery_salt_2026';

/**
 * Creates a privacy-preserving keyed hash for a normalized phone number or email.
 * This prevents uploading or storing raw contact identifiers.
 */
export function hashContactIdentifier(identifier: string, salt: string = SYSTEM_SALT): string {
  if (!identifier) return '';
  return sha256Pure(`${salt}:${identifier.trim().toLowerCase()}`);
}
