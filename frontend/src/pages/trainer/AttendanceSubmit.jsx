import { useState } from 'react';
import { CloudArrowUpIcon, DocumentTextIcon, PhotoIcon, VideoCameraIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { submitAttendance } from '../../services/attendanceService';
import { createAttendanceFormData, validateFileSize, validateFileType, formatFileSize } from '../../services/fileUploadService';

const AttendanceSubmit = () => {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    // Form state
    const [formData, setFormData] = useState({
        scheduleId: '',
        trainerId: 1, // Mock - should come from auth
        collegeId: '',
        dayNumber: '',
        latitude: null,
        longitude: null
    });

    // File state
    const [files, setFiles] = useState({
        attendancePdf: null,
        studentsPhoto: null,
        signature: null,
        activityPhotos: [],
        activityVideos: []
    });

    // Get current location
    const captureLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setFormData(prev => ({
                        ...prev,
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    }));
                },
                (error) => {
                    console.error('Error getting location:', error);
                    setError('Could not capture location. Please enable location services.');
                }
            );
        }
    };

    const handleFileChange = (e, fieldName, multiple = false) => {
        const selectedFiles = multiple ? Array.from(e.target.files) : e.target.files[0];

        // Validate files
        if (multiple) {
            const invalidFiles = selectedFiles.filter(file => !validateFileSize(file, 50));
            if (invalidFiles.length > 0) {
                setError(`Some files are too large. Maximum size is 50MB.`);
                return;
            }
        } else if (selectedFiles && !validateFileSize(selectedFiles, 50)) {
            setError('File is too large. Maximum size is 50MB.');
            return;
        }

        setFiles(prev => ({ ...prev, [fieldName]: selectedFiles }));
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.collegeId || !formData.dayNumber) {
            setError('Please fill in all required fields');
            return;
        }

        if (!files.attendancePdf || !files.studentsPhoto || !files.signature) {
            setError('Please upload all required files (PDF, Photo, Signature)');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            // Create FormData
            const submitData = createAttendanceFormData({
                ...formData,
                ...files,
                locationCapturedAt: new Date().toISOString()
            });

            // Submit to API
            await submitAttendance(submitData);

            setSuccess(true);
            // Reset form
            setFormData({
                scheduleId: '',
                trainerId: 1,
                collegeId: '',
                dayNumber: '',
                latitude: null,
                longitude: null
            });
            setFiles({
                attendancePdf: null,
                studentsPhoto: null,
                signature: null,
                activityPhotos: [],
                activityVideos: []
            });

            setTimeout(() => setSuccess(false), 5000);
        } catch (err) {
            console.error('Submission error:', err);
            setError(err.message || 'Failed to submit attendance. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">Submit Attendance</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Upload attendance records with supporting documents
                    </p>
                </div>
            </div>

            {success && (
                <div className="mt-4 rounded-md bg-green-50 p-4">
                    <p className="text-sm font-medium text-green-800">
                        ✅ Attendance submitted successfully and pending verification!
                    </p>
                </div>
            )}

            {error && (
                <div className="mt-4 rounded-md bg-red-50 p-4">
                    <p className="text-sm font-medium text-red-800">❌ {error}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                <div className="bg-white shadow sm:rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
                            Session Details
                        </h3>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    College *
                                </label>
                                <select
                                    required
                                    value={formData.collegeId}
                                    onChange={(e) => setFormData({ ...formData, collegeId: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                >
                                    <option value="">Select College</option>
                                    <option value="1">City Engineering College</option>
                                    <option value="2">Tech Institute</option>
                                    <option value="3">Management College</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    Day Number *
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    max="12"
                                    value={formData.dayNumber}
                                    onChange={(e) => setFormData({ ...formData, dayNumber: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    placeholder="1-12"
                                />
                            </div>
                        </div>

                        <div className="mt-4">
                            <button
                                type="button"
                                onClick={captureLocation}
                                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                            >
                                <MapPinIcon className="h-5 w-5 mr-2" />
                                {formData.latitude ? '✅ Location Captured' : 'Capture Location'}
                            </button>
                            {formData.latitude && (
                                <p className="mt-2 text-xs text-gray-500">
                                    Lat: {formData.latitude.toFixed(6)}, Lng: {formData.longitude.toFixed(6)}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* File Uploads */}
                <div className="bg-white shadow sm:rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
                            Required Documents
                        </h3>

                        <div className="space-y-4">
                            {/* Attendance PDF */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    <DocumentTextIcon className="h-5 w-5 inline mr-2" />
                                    Attendance List (PDF) *
                                </label>
                                <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => handleFileChange(e, 'attendancePdf')}
                                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                {files.attendancePdf && (
                                    <p className="mt-1 text-xs text-gray-500">
                                        {files.attendancePdf.name} ({formatFileSize(files.attendancePdf.size)})
                                    </p>
                                )}
                            </div>

                            {/* Students Photo */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    <PhotoIcon className="h-5 w-5 inline mr-2" />
                                    Students Photo (Geo-tagged) *
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleFileChange(e, 'studentsPhoto')}
                                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                {files.studentsPhoto && (
                                    <p className="mt-1 text-xs text-gray-500">
                                        {files.studentsPhoto.name} ({formatFileSize(files.studentsPhoto.size)})
                                    </p>
                                )}
                            </div>

                            {/* Signature */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    <DocumentTextIcon className="h-5 w-5 inline mr-2" />
                                    E-Signature *
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleFileChange(e, 'signature')}
                                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                {files.signature && (
                                    <p className="mt-1 text-xs text-gray-500">
                                        {files.signature.name} ({formatFileSize(files.signature.size)})
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Optional Files */}
                <div className="bg-white shadow sm:rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
                            Optional: Activity Media
                        </h3>

                        <div className="space-y-4">
                            {/* Activity Photos */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    <PhotoIcon className="h-5 w-5 inline mr-2" />
                                    Activity Photos (up to 5)
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => handleFileChange(e, 'activityPhotos', true)}
                                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                {files.activityPhotos.length > 0 && (
                                    <p className="mt-1 text-xs text-gray-500">
                                        {files.activityPhotos.length} photo(s) selected
                                    </p>
                                )}
                            </div>

                            {/* Activity Videos */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    <VideoCameraIcon className="h-5 w-5 inline mr-2" />
                                    Activity Videos (up to 3)
                                </label>
                                <input
                                    type="file"
                                    accept="video/*"
                                    multiple
                                    onChange={(e) => handleFileChange(e, 'activityVideos', true)}
                                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                                {files.activityVideos.length > 0 && (
                                    <p className="mt-1 text-xs text-gray-500">
                                        {files.activityVideos.length} video(s) selected
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end space-x-3">
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                    >
                        <CloudArrowUpIcon className="h-5 w-5 mr-2" />
                        {loading ? 'Submitting...' : 'Submit Attendance'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AttendanceSubmit;
