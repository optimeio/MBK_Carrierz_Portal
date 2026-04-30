import { useState } from 'react';
import { HomeIcon, ClockIcon, ClipboardDocumentCheckIcon, CurrencyRupeeIcon, UserCircleIcon, IdentificationIcon } from '@heroicons/react/24/outline';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import IDCardModal from '../components/modals/IDCardModal';

const MobileTrainerLayout = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { currentUser } = useAuth();
    const [showIDCard, setShowIDCard] = useState(false);

    const navItems = [
        { name: 'Home', href: '/trainer/dashboard', icon: HomeIcon },
        { name: 'Schedule', href: '/trainer/schedule', icon: ClockIcon },
        { name: 'Pay', href: '/trainer/pay-slips', icon: CurrencyRupeeIcon },
        { name: 'Profile', href: '/trainer/profile', icon: UserCircleIcon },
    ];

    // Conditionally add ID Card
    if (currentUser?.verificationStatus === 'Verified' || currentUser?.verificationStatus === 'verified') {
        // Insert ID Card before Profile
        navItems.splice(3, 0, { name: 'ID Card', href: '#id-card', icon: IdentificationIcon, isModal: true });
    }

    const handleNavClick = (item) => {
        if (item.isModal) {
            setShowIDCard(true);
        } else {
            navigate(item.href);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Main Content */}
            <div className="px-2 sm:px-4 py-4">
                {children}
            </div>

            {/* ID Card Modal */}
            <IDCardModal
                isOpen={showIDCard}
                onClose={() => setShowIDCard(false)}
                user={currentUser}
            />

            {/* Mobile Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom md:hidden z-50">
                <div className={`grid grid-cols-${navItems.length} gap-0`}>
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.href;
                        return (
                            <button
                                key={item.name}
                                onClick={() => handleNavClick(item)}
                                className={`flex flex-col items-center justify-center py-3 px-1 transition-colors ${isActive
                                    ? 'text-indigo-600'
                                    : 'text-gray-600 active:bg-gray-100'
                                    }`}
                            >
                                <item.icon className="h-6 w-6 mb-1" />
                                <span className="text-xs font-medium">{item.name}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default MobileTrainerLayout;
