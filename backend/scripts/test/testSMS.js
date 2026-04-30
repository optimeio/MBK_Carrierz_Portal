const { sendSMS } = require('../utils/smsService');

const testSMS = async () => {
    try {
        console.log('--- Test 1: Global Number (Mock) ---');
        await sendSMS('+1234567890', 'Test Global SMS');

        console.log('\n--- Test 2: India Number (Mock DLT) ---');
        // This should trigger the DLT logic in the mock log
        await sendSMS('+919876543210', 'Test India SMS', 'VERIFICATION');

    } catch (error) {
        console.error('SMS Test Failed:', error);
    }
};

testSMS();
