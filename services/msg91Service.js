const axios = require('axios');

/**
 * Verify MSG91 OTP Access Token
 * @param {string} accessToken - JWT token received from MSG91 OTP widget
 * @param {string} authKey - Your MSG91 Auth Key
 * @returns {Promise<object>} Verification result
 */
const verifyMsg91Token = async (accessToken, authKey) => {
    try {
        const response = await axios.post(
            'https://control.msg91.com/api/v5/widget/verifyAccessToken',
            {
                authkey: authKey,
                'access-token': accessToken
            },
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        console.error('MSG91 Token Verification Error:', error.response?.data || error.message);
        return {
            success: false,
            error: error.response?.data || error.message
        };
    }
};

module.exports = {
    verifyMsg91Token
};
