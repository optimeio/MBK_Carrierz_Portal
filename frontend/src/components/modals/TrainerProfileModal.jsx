import { Fragment, useState } from 'react';
import { Dialog, Transition, Tab } from '@headlessui/react';
import { XMarkIcon, CheckCircleIcon, XCircleIcon, DocumentArrowUpIcon, EyeIcon, EyeSlashIcon, PencilSquareIcon, CameraIcon, UserCircleIcon, IdentificationIcon } from '@heroicons/react/24/outline';
import { uploadDocument, verifyDocument, updateTrainer, uploadProfilePicture } from '../../services/trainerService';
import { api } from '../../services/api';
import IDCardModal from './IDCardModal';

function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

const TrainerProfileModal = ({ isOpen, onClose, trainer, onUpdate, onEdit }) => {
    const [uploading, setUploading] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [updatingPassword, setUpdatingPassword] = useState(false);
    const [viewingImage, setViewingImage] = useState(false); // ADDED: State for Lightbox
    const [isIDCardOpen, setIsIDCardOpen] = useState(false);

    if (!trainer) return null;

    const handleFileUpload = async (e, documentType) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        // Append text fields first for better compatibility
        formData.append('targetTrainerId', trainer.id);
        formData.append('documentType', documentType);
        formData.append('document', file);

        try {
            setUploading(true);
            await uploadDocument(formData);
            alert('Document uploaded successfully!');
            // Await the update to ensure UI refreshes
            if (onUpdate) {
                await onUpdate();
            }
        } catch (error) {
            console.error('Upload failed:', error);
            alert('Failed to upload document.');
        } finally {
            setUploading(false);
        }
    };

    const handleProfilePictureUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('trainerId', trainer.id);

        try {
            setUploading(true);
            const response = await uploadProfilePicture(formData);
            if (response.success || response.data) {
                alert('Profile picture updated successfully!');
                if (onUpdate) await onUpdate(); // Refresh to show new image
            } else {
                throw new Error('Upload failed');
            }
        } catch (error) {
            console.error('Profile picture upload failed:', error);
            alert('Failed to update profile picture.');
        } finally {
            setUploading(false);
        }
    };

    const handleVerify = async (documentType, isVerified, reason = null) => {
        try {
            setVerifying(true);
            await verifyDocument(trainer.id, {
                documentType,
                verified: isVerified,
                rejectionReason: reason
            });
            alert(`Document ${isVerified ? 'verified' : 'rejected'} successfully!`);
            onUpdate();
        } catch (error) {
            console.error('Verification failed:', error);
            alert('Failed to update verification status.');
        } finally {
            setVerifying(false);
        }
    };

    const DocumentSection = ({ title, docKey, docData }) => {
        const isVerified = docData?.verified;
        const fileUrl = docData?.file || docData?.front || docData?.passbook; // Handle different structures
        const isAadhar = docKey === 'aadhar';
        const isResume = docKey === 'resume';

        return (
            <div className="border rounded-lg p-4 mb-4 bg-gray-50">
                <div className="flex justify-between items-start">
                    <div>
                        <h4 className="text-sm font-medium text-gray-900">{title}</h4>
                        <p className="text-xs text-gray-500 mt-1">
                            Status:
                            <span className={`ml-1 font-medium ${isVerified ? 'text-green-600' : 'text-yellow-600'}`}>
                                {isVerified ? 'Verified' : 'Pending Verification'}
                            </span>
                        </p>
                        {docData?.rejectionReason && !isVerified && (
                            <p className="text-xs text-red-600 mt-1">Reason: {docData.rejectionReason}</p>
                        )}
                    </div>
                    <div className="flex space-x-2">
                        {!isVerified && (
                            <>
                                <button
                                    onClick={() => handleVerify(docKey, true)}
                                    disabled={verifying}
                                    className="p-1 text-green-600 hover:bg-green-100 rounded"
                                    title="Approve"
                                >
                                    <CheckCircleIcon className="h-6 w-6" />
                                </button>
                                <button
                                    onClick={() => {
                                        const reason = prompt('Enter rejection reason:');
                                        if (reason) handleVerify(docKey, false, reason);
                                    }}
                                    disabled={verifying}
                                    className="p-1 text-red-600 hover:bg-red-100 rounded"
                                    title="Reject"
                                >
                                    <XCircleIcon className="h-6 w-6" />
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <div className="mt-4">
                    {isAadhar ? (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-gray-500 mb-2">Front</p>
                                {docData?.front ? (
                                    <a href={`http://localhost:5001${docData.front}`} target="_blank" rel="noopener noreferrer" className="text-indigo-600 text-sm hover:underline">View Front</a>
                                ) : (
                                    <input type="file" onChange={(e) => handleFileUpload(e, 'aadhar_front')} className="text-xs" />
                                )}
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-2">Back</p>
                                {docData?.back ? (
                                    <a href={`http://localhost:5001${docData.back}`} target="_blank" rel="noopener noreferrer" className="text-indigo-600 text-sm hover:underline">View Back</a>
                                ) : (
                                    <input type="file" onChange={(e) => handleFileUpload(e, 'aadhar_back')} className="text-xs" />
                                )}
                            </div>
                        </div>
                    ) : (
                        <div>
                            {fileUrl ? (
                                <div className="flex items-center space-x-4">
                                    <a href={`http://localhost:5001${fileUrl}`} target="_blank" rel="noopener noreferrer" className="text-indigo-600 text-sm hover:underline">
                                        {isResume ? 'View Resume' : 'View Document'}
                                    </a>
                                    <label className="cursor-pointer text-xs text-indigo-600 hover:text-indigo-900 border border-indigo-600 rounded px-2 py-1">
                                        <span>{uploading ? 'Uploading...' : 'Update'}</span>
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept={isResume ? "application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "image/*,application/pdf"}
                                            onChange={(e) => handleFileUpload(e, docKey === 'bank' ? 'bank_passbook' : docKey)}
                                            disabled={uploading}
                                        />
                                    </label>
                                </div>
                            ) : (
                                <input
                                    type="file"
                                    onChange={(e) => handleFileUpload(e, docKey === 'bank' ? 'bank_passbook' : docKey)}
                                    className="text-xs"
                                    accept={isResume ? "application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "image/*,application/pdf"}
                                />
                            )}
                        </div>
                    )}
                </div>
            </div>
        );
    };


    const handlePasswordUpdate = async () => {
        if (!newPassword || newPassword.length < 6) {
            alert('Password must be at least 6 characters long.');
            return;
        }

        try {
            setUpdatingPassword(true);
            await updateTrainer(trainer.id, { password: newPassword });
            alert('Password updated successfully!');
            setNewPassword('');
            setShowPassword(false);
        } catch (error) {
            console.error('Failed to update password:', error);
            alert('Failed to update password.');
        } finally {
            setUpdatingPassword(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500 bg-opacity-75">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl h-[80vh] overflow-y-auto relative">
                <div className="absolute top-4 right-4 flex space-x-2">
                    {trainer.verificationStatus === 'verified' && (
                        <button
                            onClick={() => setIsIDCardOpen(true)}
                            className="text-gray-400 hover:text-indigo-500"
                            title="View ID Card"
                        >
                            <IdentificationIcon className="h-6 w-6" />
                        </button>
                    )}
                    <button
                        onClick={onEdit}
                        className="text-gray-400 hover:text-blue-500"
                        title="Edit Profile"
                    >
                        <PencilSquareIcon className="h-6 w-6" />
                    </button>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-500"
                        title="Close"
                    >
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>
                <div className="flex items-center space-x-5 mb-6 pr-12 mt-8">
                    <div className="relative h-20 w-20 flex-shrink-0">
                        {/* View Action */}
                        <div
                            className="h-20 w-20 rounded-full overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => {
                                if (trainer.profilePicture) {
                                    setViewingImage(true); // UPDATED: Open Lightbox instead of new tab
                                }
                            }}
                            title={trainer.profilePicture ? "Click to View Full Size" : "No Profile Picture"}
                        >
                            {trainer.profilePicture ? (
                                <img
                                    src={`http://localhost:5001${trainer.profilePicture}`}
                                    alt={trainer.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="h-full w-full bg-indigo-600 flex items-center justify-center text-white text-3xl font-bold uppercase">
                                    {trainer.name ? trainer.name.charAt(0) : 'T'}
                                </div>
                            )}
                        </div>

                        {/* Upload Action */}


                        {uploading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-70 rounded-full pointer-events-none">
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
                            </div>
                        )}
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">{trainer.name}</h3>
                        <p className="text-sm text-gray-500 font-mono mb-1">{trainer.trainerId || 'No ID'}</p>
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${trainer.verificationStatus === 'verified' ? 'bg-green-100 text-green-800' :
                            trainer.verificationStatus === 'rejected' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                            }`}>
                            {trainer.verificationStatus || 'Pending'}
                        </span>
                    </div>
                </div>

                <Tab.Group>
                    <Tab.List className="flex space-x-1 rounded-xl bg-blue-900/20 p-1">
                        {['Details', 'Stats'].map((category) => (
                            <Tab
                                key={category}
                                className={({ selected }) =>
                                    classNames(
                                        'w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700',
                                        'ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2',
                                        selected
                                            ? 'bg-white shadow'
                                            : 'text-blue-100 hover:bg-white/[0.12] hover:text-white'
                                    )
                                }
                            >
                                {category}
                            </Tab>
                        ))}
                    </Tab.List>
                    <Tab.Panels className="mt-2">
                        {/* Details Tab */}
                        <Tab.Panel className="rounded-xl bg-white p-3">
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Email</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{trainer.email}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Phone</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{trainer.phone || 'N/A'}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Specialization</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{trainer.specialization || 'N/A'}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Verification Status</dt>
                                    <dd className="mt-1 text-sm text-gray-900 capitalize flex items-center gap-2">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${trainer.verificationStatus === 'verified' ? 'bg-green-100 text-green-800' :
                                            trainer.verificationStatus === 'rejected' ? 'bg-red-100 text-red-800' :
                                                'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {trainer.verificationStatus}
                                        </span>
                                        {trainer.verificationStatus !== 'verified' && (
                                            <button
                                                onClick={async () => {
                                                    if (confirm('Are you sure you want to verify this trainer?')) {
                                                        try {
                                                            await updateTrainer(trainer.id, { status: 'verified' });
                                                            alert('Trainer verified successfully');
                                                            onUpdate();
                                                        } catch (error) {
                                                            console.error('Verification failed:', error);
                                                            alert('Failed to verify trainer');
                                                        }
                                                    }
                                                }}
                                                className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded border border-green-200 hover:bg-green-100"
                                            >
                                                Approve
                                            </button>
                                        )}
                                        {trainer.verificationStatus !== 'rejected' && (
                                            <button
                                                onClick={async () => {
                                                    if (confirm('Are you sure you want to reject this trainer?')) {
                                                        try {
                                                            await api.put(`/users/${trainer.userId}/reject`);
                                                            alert('Trainer rejected');
                                                            onUpdate();
                                                        } catch (error) {
                                                            console.error('Rejection failed:', error);
                                                            alert('Failed to reject trainer');
                                                        }
                                                    }
                                                }}
                                                className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded border border-red-200 hover:bg-red-100"
                                            >
                                                Reject
                                            </button>
                                        )}
                                    </dd>
                                </div>
                            </dl>

                            {/* Password Update Section */}
                            <div className="mt-6 border-t pt-4">
                                <h4 className="text-sm font-medium text-gray-900 mb-3">Security</h4>
                                <div className="max-w-xs">
                                    <label htmlFor="new-password" className="block text-xs font-medium text-gray-500">Change Password</label>
                                    <div className="relative mt-1 flex items-center">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="new-password"
                                            id="new-password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="Enter new password"
                                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2 pr-10"
                                        />
                                        <button
                                            type="button"
                                            className="absolute inset-y-0 right-0 flex items-center pr-3"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <EyeSlashIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
                                            ) : (
                                                <EyeIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handlePasswordUpdate}
                                        disabled={updatingPassword || !newPassword}
                                        className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                                    >
                                        {updatingPassword ? 'Updating...' : 'Update Password'}
                                    </button>
                                </div>
                            </div>
                        </Tab.Panel>

                        {/* Stats Tab */}
                        <Tab.Panel className="rounded-xl bg-white p-3">
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                                    <dt className="truncate text-sm font-medium text-gray-500">Total Assigned</dt>
                                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{trainer.stats?.totalDaysAssigned || 0}</dd>
                                </div>
                                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                                    <dt className="truncate text-sm font-medium text-gray-500">Completed</dt>
                                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-green-600">{trainer.stats?.completedSchedule || 0}</dd>
                                </div>
                                {/* <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                                    <dt className="truncate text-sm font-medium text-gray-500">Pending</dt>
                                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-yellow-600">{(trainer.stats?.totalDaysAssigned || 0) - (trainer.stats?.completedSchedule || 0)}</dd>
                                </div> */}
                            </div>
                        </Tab.Panel>
                    </Tab.Panels>
                </Tab.Group>
            </div>

            {/* WhatsApp-style Profile Picture Lightbox */}
            {viewingImage && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-90 transition-opacity"
                    onClick={() => setViewingImage(false)}
                >
                    <div className="relative max-w-3xl max-h-[90vh] p-2" onClick={(e) => e.stopPropagation()}>
                        <button
                            className="absolute -top-10 right-0 text-white hover:text-gray-300 transition-colors"
                            onClick={() => setViewingImage(false)}
                        >
                            <XMarkIcon className="h-8 w-8" />
                        </button>
                        <img
                            src={`http://localhost:5001${trainer.profilePicture}`}
                            alt={trainer.name}
                            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
                        />
                    </div>
                </div>
            )}

            {/* ID Card Modal */}
            <IDCardModal
                isOpen={isIDCardOpen}
                onClose={() => setIsIDCardOpen(false)}
                user={trainer}
            />
        </div>
    );
};

export default TrainerProfileModal;
