import React, { useRef, useEffect, useState } from 'react';
import { XCircleIcon, PhoneIcon, EnvelopeIcon, MapPinIcon, IdentificationIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import html2canvas from 'html2canvas';
import { getTrainerProfile } from '../../services/trainerService';

const IDCardModal = ({ isOpen, onClose, user: initialUser }) => {
    const cardRef = useRef(null);
    const [profile, setProfile] = useState(initialUser || {});

    useEffect(() => {
        if (isOpen && initialUser?.role === 'Trainer') {
            const fetchProfile = async () => {
                try {
                    const response = await getTrainerProfile();
                    if (response.data) {
                        setProfile(prev => ({ ...prev, ...response.data }));
                    } else if (response.user) { // Fallback if structure varies
                        setProfile(prev => ({ ...prev, ...response.user }));
                    } else {
                        // Assume response is the profile itself if no data/user wrapper
                        setProfile(prev => ({ ...prev, ...response }));
                    }
                } catch (err) {
                    console.error("Failed to fetch trainer profile for ID card:", err);
                }
            };
            fetchProfile();
        } else {
            setProfile(initialUser || {});
        }
    }, [isOpen, initialUser]);

    if (!isOpen) return null;

    // Use 'profile' instead of 'user' for display
    const user = profile;

    const handleDownload = async () => {
        if (cardRef.current) {
            try {
                const canvas = await html2canvas(cardRef.current, {
                    scale: 2, // Higher resolution
                    useCORS: true,
                    backgroundColor: null,
                });
                const link = document.createElement('a');
                link.download = `${user?.name || 'trainer'}_id_card.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
            } catch (error) {
                console.error("Error generating ID card image:", error);
                alert("Failed to download ID card.");
            }
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col items-center">

                {/* ID Card Container - Using inline styles to avoid html2canvas oklab errors */}
                <div ref={cardRef} className="w-[350px] shadow-lg overflow-hidden relative" style={{ backgroundColor: '#ffffff' }}>
                    {/* Header Design with Curves */}
                    <div className="absolute top-0 left-0 w-full h-48 overflow-hidden" style={{ backgroundColor: '#2d2a6e' }}>
                        {/* Decorative curves */}
                        <div className="absolute bottom-0 w-full h-16" style={{ backgroundColor: '#ffffff', clipPath: 'ellipse(60% 80% at 50% 100%)' }}></div>
                        <div className="absolute top-0 right-0 w-40 h-40 rounded-full transform translate-x-10 -translate-y-10" style={{ backgroundColor: 'rgba(147, 51, 234, 0.2)', filter: 'blur(64px)' }}></div>
                        <div className="absolute top-0 left-0 w-40 h-40 rounded-full transform -translate-x-10 -translate-y-10" style={{ backgroundColor: 'rgba(37, 99, 235, 0.2)', filter: 'blur(64px)' }}></div>
                    </div>

                    {/* Content */}
                    <div className="relative z-10 pt-4 pb-2 px-6 flex flex-col items-center h-full min-h-[550px]">
                        {/* Logos */}
                        <div className="flex justify-between w-full mb-2 items-start">
                            <img src="/n3.webp" alt="Govt Logo" className="h-14 object-contain" />
                            <img src="/n4.webp" alt="Naan Mudhalvan" className="h-12 object-contain rounded p-1" style={{ backgroundColor: '#ffffff' }} />
                        </div>

                        {/* Trainer Label */}
                        <h2 className="text-2xl font-bold tracking-wider mb-4 mt-2 shadow-sm" style={{ color: '#ffffff' }}>TRAINER</h2>

                        {/* Profile Picture */}
                        <div className="relative mb-3 mt-2">
                            <div className="w-32 h-32 rounded-full border-[6px] shadow-xl overflow-hidden z-20" style={{ borderColor: '#ffffff', backgroundColor: '#f3f4f6' }}>
                                {user?.profilePicture ? (
                                    <img
                                        src={user.profilePicture.startsWith('http') ? user.profilePicture : `http://localhost:5001${user.profilePicture}`}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                        crossOrigin="anonymous"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-5xl font-bold uppercase" style={{ backgroundColor: '#4f46e5', color: '#ffffff' }}>
                                        {(user?.name || 'T').charAt(0)}
                                    </div>
                                )}
                            </div>
                            <div className="absolute inset-0 rounded-full border-[3px] scale-105 pointer-events-none" style={{ borderColor: '#a855f7' }}></div>
                        </div>

                        {/* Name */}
                        <h3 className="text-xl font-bold mb-6 uppercase text-center" style={{ color: '#1f2937' }}>{user?.name || 'TRAINER NAME'}</h3>

                        {/* Details Grid */}
                        <div className="w-full grid grid-cols-2 gap-x-4 gap-y-4 text-sm mb-8 px-2">
                            {/* ID */}
                            <div className="flex items-start gap-2 col-span-1">
                                <IdentificationIcon className="w-5 h-5 mt-0.5 shrink-0" style={{ color: '#2d2a6e' }} />
                                <div>
                                    <p className="text-xs" style={{ color: '#6b7280' }}>ID No:</p>
                                    <p className="font-semibold break-words" style={{ color: '#1f2937' }}>{user?.trainerCode || user?.trainerId || 'N/A'}</p>
                                </div>
                            </div>

                            {/* Specialization */}
                            <div className="flex items-start gap-2 col-span-1">
                                <AcademicCapIcon className="w-5 h-5 mt-0.5 shrink-0" style={{ color: '#2d2a6e' }} />
                                <div>
                                    <p className="text-xs" style={{ color: '#6b7280' }}>Specialization:</p>
                                    <p className="font-semibold break-words" style={{ color: '#1f2937' }}>{user?.specialization || 'N/A'}</p>
                                </div>
                            </div>

                            {/* Phone */}
                            <div className="flex items-start gap-2 col-span-1">
                                <PhoneIcon className="w-5 h-5 mt-0.5 shrink-0" style={{ color: '#2d2a6e' }} />
                                <div>
                                    <p className="text-xs" style={{ color: '#6b7280' }}>Phone:</p>
                                    <p className="font-semibold" style={{ color: '#1f2937' }}>{user?.phoneNumber || user?.phone || 'N/A'}</p>
                                </div>
                            </div>

                            {/* Email */}
                            <div className="flex items-start gap-2 col-span-1">
                                <EnvelopeIcon className="w-5 h-5 mt-0.5 shrink-0" style={{ color: '#2d2a6e' }} />
                                <div>
                                    <p className="text-xs" style={{ color: '#6b7280' }}>Email:</p>
                                    <p className="font-semibold break-words text-xs" style={{ color: '#1f2937' }}>{user?.email || 'N/A'}</p>
                                </div>
                            </div>

                            {/* City */}
                            <div className="flex items-start gap-2 col-span-2">
                                <MapPinIcon className="w-5 h-5 mt-0.5 shrink-0" style={{ color: '#2d2a6e' }} />
                                <div>
                                    <p className="text-xs" style={{ color: '#6b7280' }}>City:</p>
                                    <p className="font-semibold uppercase" style={{ color: '#1f2937' }}>{user?.city || 'N/A'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="absolute bottom-0 left-0 w-full py-2 text-center" style={{ backgroundColor: '#2d2a6e' }}>
                            <p className="text-[10px] font-semibold tracking-widest" style={{ color: '#ffffff' }}>MBK TECHNOLOGY</p>
                        </div>
                    </div>
                </div>

                {/* Close Button & Actions */}
                <div className="absolute top-4 right-4 z-50 flex gap-2">
                    <button
                        onClick={handleDownload}
                        className="p-2 bg-white/30 backdrop-blur-md rounded-full text-white hover:bg-white/50 transition-colors shadow-sm"
                        title="Download ID Card"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                    </button>
                    <button
                        onClick={onClose}
                        className="p-2 bg-white/30 backdrop-blur-md rounded-full text-white hover:bg-white/50 transition-colors shadow-sm"
                        title="Close"
                    >
                        <XCircleIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default IDCardModal;
