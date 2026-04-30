/**
 * Bank Verification Utilities
 * Provides functions for validating IFSC codes, account numbers, and bank names
 */

/**
 * Validate IFSC code format
 * Format: 4 letters (bank code) + 0 + 6 alphanumeric characters (branch code)
 * Example: SBIN0001234
 */
const validateIFSCFormat = (ifsc) => {
    if (!ifsc) return false;
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    return ifscRegex.test(ifsc.toUpperCase());
};

/**
 * Verify IFSC code using RazorPay IFSC API
 * Returns bank details if valid, null if invalid
 */
const verifyIFSCCode = async (ifsc) => {
    if (!validateIFSCFormat(ifsc)) {
        return { valid: false, error: 'Invalid IFSC format' };
    }

    try {
        const response = await fetch(`https://ifsc.razorpay.com/${ifsc.toUpperCase()}`);

        if (response.status === 404) {
            return { valid: false, error: 'IFSC code not found' };
        }

        if (!response.ok) {
            return { valid: false, error: 'Unable to verify IFSC code' };
        }

        const data = await response.json();

        return {
            valid: true,
            bank: data.BANK,
            branch: data.BRANCH,
            address: data.ADDRESS,
            city: data.CITY,
            state: data.STATE,
            bankCode: data.BANKCODE,
            ifsc: data.IFSC
        };
    } catch (error) {
        console.error('IFSC verification error:', error);
        return { valid: false, error: 'Network error during verification' };
    }
};

/**
 * Validate account number format
 * Typically 9-18 digits, allows some banks to have alphanumeric
 */
const validateAccountNumber = (accountNumber) => {
    if (!accountNumber) return { valid: false, error: 'Account number is required' };

    // Remove spaces
    const cleaned = accountNumber.replace(/\s/g, '');

    // Check length (9-18 characters)
    if (cleaned.length < 9 || cleaned.length > 18) {
        return { valid: false, error: 'Account number must be 9-18 characters' };
    }

    // Check if alphanumeric
    const alphanumericRegex = /^[A-Z0-9]+$/i;
    if (!alphanumericRegex.test(cleaned)) {
        return { valid: false, error: 'Account number can only contain letters and numbers' };
    }

    // Most account numbers are numeric
    const numericRegex = /^\d+$/;
    if (!numericRegex.test(cleaned)) {
        // Some banks allow alphanumeric, but warn user
        return { valid: true, warning: 'Alphanumeric account numbers are rare. Please verify.' };
    }

    return { valid: true };
};

/**
 * Validate bank name
 */
const validateBankName = (bankName) => {
    if (!bankName || bankName.trim().length === 0) {
        return { valid: false, error: 'Bank name is required' };
    }

    if (bankName.trim().length < 3) {
        return { valid: false, error: 'Bank name too short' };
    }

    return { valid: true };
};

module.exports = {
    validateIFSCFormat,
    verifyIFSCCode,
    validateAccountNumber,
    validateBankName
};
