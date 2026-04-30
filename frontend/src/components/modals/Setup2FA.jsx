import { useAuth } from '../../context/AuthContext';
import TwoFactorSetup from './TwoFactorSetup';

const Setup2FA = ({ isOpen, onClose }) => {
    const { currentUser } = useAuth();

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
            <div className="relative w-full max-w-md">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 z-10"
                >
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                {/* TwoFactorSetup has its own card styling, so we just place it here */}
                {currentUser ? (
                    <TwoFactorSetup userId={currentUser.id} onComplete={onClose} />
                ) : (
                    <div className="bg-white p-6 rounded-lg text-center text-red-600">
                        User not authenticated
                    </div>
                )}
            </div>
        </div>
    );
};

export default Setup2FA;
