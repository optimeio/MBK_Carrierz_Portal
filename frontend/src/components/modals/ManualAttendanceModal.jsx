import { Fragment, useState, useEffect } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, CalendarIcon, ClockIcon } from '@heroicons/react/24/outline';
import { createManualAttendance } from '../../services/attendanceService';

const ManualAttendanceModal = ({ isOpen, onClose, trainers, colleges, onSuccess }) => {
    const [formData, setFormData] = useState({
        trainerId: '',
        collegeId: '',
        date: new Date().toISOString().split('T')[0],
        checkInTime: '',
        checkOutTime: '',
        status: 'Present',
        remarks: ''
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!isOpen) {
            // Reset form when modal closes
            setFormData({
                trainerId: '',
                collegeId: '',
                date: new Date().toISOString().split('T')[0],
                checkInTime: '',
                checkOutTime: '',
                status: 'Present',
                remarks: ''
            });
            setImageFile(null);
            setImagePreview(null);
            setError(null);
        }
    }, [isOpen]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Validate required fields
            if (!formData.trainerId || !formData.collegeId || !formData.date) {
                throw new Error('Please fill in all required fields');
            }

            await createManualAttendance(formData, imageFile);

            if (onSuccess) {
                onSuccess('Manual attendance recorded successfully!');
            }
            onClose();
        } catch (err) {
            console.error('Error creating manual attendance:', err);
            setError(err.response?.data?.message || err.message || 'Failed to record attendance');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Transition.Root show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                </Transition.Child>

                <div className="fixed inset-0 z-10 overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            enterTo="opacity-100 translate-y-0 sm:scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        >
                            <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
                                <div className="absolute right-0 top-0 pr-4 pt-4">
                                    <button
                                        type="button"
                                        className="rounded-md bg-white text-gray-400 hover:text-gray-500"
                                        onClick={onClose}
                                    >
                                        <span className="sr-only">Close</span>
                                        <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                                    </button>
                                </div>

                                <div className="sm:flex sm:items-start">
                                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                                        <Dialog.Title as="h3" className="text-lg font-semibold leading-6 text-gray-900 mb-4">
                                            Manual Attendance Entry
                                        </Dialog.Title>

                                        {error && (
                                            <div className="mb-4 p-3 bg-red-50 text-red-800 rounded-md text-sm">
                                                {error}
                                            </div>
                                        )}

                                        <form onSubmit={handleSubmit} className="space-y-4">
                                            {/* Trainer Selection */}
                                            <div>
                                                <label htmlFor="trainerId" className="block text-sm font-medium text-gray-700">
                                                    Trainer <span className="text-red-500">*</span>
                                                </label>
                                                <select
                                                    id="trainerId"
                                                    name="trainerId"
                                                    value={formData.trainerId}
                                                    onChange={handleInputChange}
                                                    required
                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                >
                                                    <option value="">Select Trainer</option>
                                                    {trainers.map(trainer => (
                                                        <option key={trainer.id} value={trainer.id}>
                                                            {trainer.User?.name || trainer.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* College Selection */}
                                            <div>
                                                <label htmlFor="collegeId" className="block text-sm font-medium text-gray-700">
                                                    College <span className="text-red-500">*</span>
                                                </label>
                                                <select
                                                    id="collegeId"
                                                    name="collegeId"
                                                    value={formData.collegeId}
                                                    onChange={handleInputChange}
                                                    required
                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                >
                                                    <option value="">Select College</option>
                                                    {colleges.map(college => (
                                                        <option key={college.id} value={college.id}>
                                                            {college.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Date */}
                                            <div>
                                                <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                                                    Date <span className="text-red-500">*</span>
                                                </label>
                                                <div className="mt-1 relative">
                                                    <input
                                                        type="date"
                                                        id="date"
                                                        name="date"
                                                        value={formData.date}
                                                        onChange={handleInputChange}
                                                        required
                                                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                    />
                                                    <CalendarIcon className="absolute right-3 top-2 h-5 w-5 text-gray-400 pointer-events-none" />
                                                </div>
                                            </div>

                                            {/* Time Fields */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label htmlFor="checkInTime" className="block text-sm font-medium text-gray-700">
                                                        Check-in Time
                                                    </label>
                                                    <div className="mt-1 relative">
                                                        <input
                                                            type="time"
                                                            id="checkInTime"
                                                            name="checkInTime"
                                                            value={formData.checkInTime}
                                                            onChange={handleInputChange}
                                                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                        />
                                                        <ClockIcon className="absolute right-3 top-2 h-5 w-5 text-gray-400 pointer-events-none" />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label htmlFor="checkOutTime" className="block text-sm font-medium text-gray-700">
                                                        Check-out Time
                                                    </label>
                                                    <div className="mt-1 relative">
                                                        <input
                                                            type="time"
                                                            id="checkOutTime"
                                                            name="checkOutTime"
                                                            value={formData.checkOutTime}
                                                            onChange={handleInputChange}
                                                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                        />
                                                        <ClockIcon className="absolute right-3 top-2 h-5 w-5 text-gray-400 pointer-events-none" />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Status */}
                                            <div>
                                                <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                                                    Status
                                                </label>
                                                <select
                                                    id="status"
                                                    name="status"
                                                    value={formData.status}
                                                    onChange={handleInputChange}
                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                >
                                                    <option value="Present">Present</option>
                                                    <option value="Late">Late</option>
                                                    <option value="Absent">Absent</option>
                                                    <option value="Leave">Leave</option>
                                                </select>
                                            </div>

                                            {/* Remarks */}
                                            <div>
                                                <label htmlFor="remarks" className="block text-sm font-medium text-gray-700">
                                                    Reason for Manual Entry
                                                </label>
                                                <textarea
                                                    id="remarks"
                                                    name="remarks"
                                                    rows={3}
                                                    value={formData.remarks}
                                                    onChange={handleInputChange}
                                                    placeholder="e.g., Network issue, Forgot to upload, etc."
                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                />
                                            </div>

                                            {/* Optional Image Upload */}
                                            <div>
                                                <label htmlFor="image" className="block text-sm font-medium text-gray-700">
                                                    Optional Image
                                                </label>
                                                <input
                                                    type="file"
                                                    id="image"
                                                    accept="image/*"
                                                    onChange={handleImageChange}
                                                    className="mt-1 block w-full text-sm text-gray-500
                                                        file:mr-4 file:py-2 file:px-4
                                                        file:rounded-md file:border-0
                                                        file:text-sm file:font-semibold
                                                        file:bg-indigo-50 file:text-indigo-700
                                                        hover:file:bg-indigo-100"
                                                />
                                                {imagePreview && (
                                                    <div className="mt-2">
                                                        <img src={imagePreview} alt="Preview" className="h-32 w-auto rounded-md" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Buttons */}
                                            <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                                                <button
                                                    type="submit"
                                                    disabled={loading}
                                                    className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:col-start-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {loading ? 'Submitting...' : 'Submit Attendance'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0"
                                                    onClick={onClose}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
};

export default ManualAttendanceModal;
