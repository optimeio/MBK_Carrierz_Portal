// Example: Complete MSG91 Login Integration

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MSG91OTP from './MSG91OTP';

const MSG91Login = () => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [showOTP, setShowOTP] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { setCurrentUser } = useAuth();

    const handleMsg91Success = (data) => {
        console.log('MSG91 Login Success:', data);

        // Store access token in localStorage (or session storage for better security)
        if (data.accessToken) {
            localStorage.setItem('accessToken', data.accessToken);
        }

        // Refresh token is already stored in HTTP-only cookie by backend

        // Set user in context
        if (data.user) {
            setCurrentUser(data.user);
        }

        // Redirect based on role
        if (data.user.role === 'Super Admin') {
            navigate('/super-admin/dashboard');
        } else if (data.user.role === 'SPOC Admin') {
            navigate('/company/dashboard');
        } else if (data.user.role === 'Trainer') {
            navigate('/trainer/dashboard');
        } else {
            navigate('/dashboard');
        }
    };

    const handleMsg91Failure = (error) => {
        console.error('MSG91 Login Failed:', error);

        // Handle specific errors
        if (error.message && error.message.includes('too many')) {
            setError('Too many attempts. Please wait before trying again.');
        } else if (error.message && error.message.includes('pending')) {
            setError('Your account is pending approval. Please contact support.');
        } else {
            setError('Login failed. Please try again.');
        }
    };

    const handlePhoneSubmit = (e) => {
        e.preventDefault();

        // Validate phone number
        if (!phoneNumber || phoneNumber.length < 10) {
            setError('Please enter a valid phone number');
            return;
        }

        setError('');
        setShowOTP(true);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-lg">
                <div>
                    <h2 className="text-center text-3xl font-extrabold text-gray-900">
                        Sign in with OTP
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Secure login via MSG91
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
                        {error}
                    </div>
                )}

                {!showOTP ? (
                    <form onSubmit={handlePhoneSubmit} className="mt-8 space-y-6">
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                                Phone Number
                            </label>
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                required
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                                placeholder="919999999999"
                                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Enter your phone number with country code (e.g., 919999999999)
                            </p>
                        </div>

                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Continue with OTP
                        </button>
                    </form>
                ) : (
                    <div>
                        <button
                            onClick={() => setShowOTP(false)}
                            className="text-sm text-indigo-600 hover:text-indigo-500 mb-4"
                        >
                            ← Change phone number
                        </button>

                        <MSG91OTP
                            widgetId="356c66655233333232383039"
                            authToken={import.meta.env.VITE_MSG91_AUTH_TOKEN}
                            identifier={phoneNumber}
                            onSuccess={handleMsg91Success}
                            onFailure={handleMsg91Failure}
                            autoSend={true}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default MSG91Login;
