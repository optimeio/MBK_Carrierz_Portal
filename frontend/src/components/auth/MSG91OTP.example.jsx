// Example: How to integrate MSG91 OTP in Login.jsx

import MSG91OTP from '../../components/auth/MSG91OTP';
import { useState } from 'react';

// Add this to your Login component:

const [phoneNumber, setPhoneNumber] = useState('');
const [showOTP, setShowOTP] = useState(false);
const [useMsg91, setUseMsg91] = useState(false); // Toggle between Firebase and MSG91

const handleMsg91Success = (data) => {
    console.log('MSG91 OTP Verified!', data);
    // Proceed with login
    // Call your backend API to create session
    // Navigate to dashboard
};

const handleMsg91Failure = (error) => {
    console.error('MSG91 Failed:', error);
    alert('OTP verification failed. Please try again.');
};

// In your JSX:
return (
    <div>
        {/* Phone Number Input */}
        <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number (with country code)
            </label>
            <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="919999999999"
                className="w-full px-4 py-2 border rounded-md"
            />
            <p className="text-xs text-gray-500 mt-1">
                Example: 919999999999 (include country code without +)
            </p>
        </div>

        {/* Toggle MSG91 / Firebase */}
        <div className="mb-4">
            <label className="flex items-center">
                <input
                    type="checkbox"
                    checked={useMsg91}
                    onChange={(e) => setUseMsg91(e.target.checked)}
                    className="mr-2"
                />
                Use MSG91 OTP instead of Firebase
            </label>
        </div>

        {/* Show MSG91 OTP Component */}
        {useMsg91 && phoneNumber && (
            <MSG91OTP
                widgetId="356c66655233333232383039"
                authToken="YOUR_MSG91_AUTH_TOKEN" // Replace with actual token
                identifier={phoneNumber}
                onSuccess={handleMsg91Success}
                onFailure={handleMsg91Failure}
                autoSend={false} // Set to true to auto-send on mount
            />
        )}
    </div>
);
