import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PlusIcon, PencilSquareIcon, TrashIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
// import BatchModal from '../../components/BatchModal';
import DayDetailsModal from '../../components/modals/DayDetailsModal';
import { api } from '../../services/api';

const MOCK_COLLEGE = {
    id: 1,
    name: 'Loading...',
    spocName: 'Loading...',
    spocPhone: '',
    spocEmail: '',
    course: ''
};

const CollegeDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [college, setCollege] = useState(MOCK_COLLEGE);
    const [days, setDays] = useState([]);
    const [trainers, setTrainers] = useState([]);
    const [selectedDay, setSelectedDay] = useState(null);
    const [isDayModalOpen, setIsDayModalOpen] = useState(false);

    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setError(null);
                const response = await api.get(`/colleges/${id}/details`);
                if (response.college) {
                    setCollege(response.college);
                    setDays(response.days || []);
                    setTrainers(response.trainers || []);
                }
            } catch (error) {
                console.error("Error fetching college details:", error);
                setError(error.message || "Failed to load college details");
            }
        };

        if (id) {
            fetchData();
        }
    }, [id]);

    const handleAddBatch = () => {
        setSelectedBatch(null);
        setIsBatchModalOpen(true);
    };

    const handleEditBatch = (batch) => {
        setSelectedBatch(batch);
        setIsBatchModalOpen(true);
    };

    const handleDayClick = (day) => {
        setSelectedDay(day);
        setIsDayModalOpen(true);
    };

    const handleVerification = async (dayId, status) => {
        try {
            // Find the day to get attendanceId
            const day = days.find(d => d.id === dayId);
            if (!day) return;

            // If no attendance record exists, create one manually
            if (!day.attendanceId) {
                console.log('No attendance record found. Creating manual entry...');

                // Validation: Ensure Trainer and Date are present
                if (!day.trainerId) {
                    alert('Cannot verify: Missing Trainer. Please edit the day details to assign a Trainer.');
                    return;
                }
                if (!day.date) {
                    alert('Cannot verify: Missing Date. Please edit the day details to ensure the Date is correct.');
                    return;
                }

                let approvedBy = null;
                if (status === 'Approved') {
                    approvedBy = prompt('Enter your name (Approved By):');
                    if (!approvedBy || !approvedBy.trim()) {
                        alert('Approved By name is required');
                        return;
                    }
                }

                const payload = {
                    trainerId: day.trainerId,
                    collegeId: id,
                    scheduleId: day.id,
                    dayNumber: day.dayNumber,
                    date: day.date,
                    status: 'Present',
                    verificationStatus: status,
                    approvedBy: approvedBy
                };

                const response = await api.post('/attendance/manual', payload);
                if (response.success) {
                    // Update local state
                    const newAttendance = response.data;
                    setDays(prevDays => prevDays.map(d =>
                        d.id === dayId ? {
                            ...d,
                            attendanceId: newAttendance._id,
                            verificationStatus: status,
                            status: status === 'Approved' ? 'Completed' : d.status,
                            approvedBy: approvedBy
                        } : d
                    ));
                    if (selectedDay?.id === dayId) {
                        setSelectedDay(prev => ({
                            ...prev,
                            attendanceId: newAttendance._id,
                            verificationStatus: status,
                            status: status === 'Approved' ? 'Completed' : prev.status,
                            approvedBy: approvedBy
                        }));
                    }
                    alert(`Attendance manually created and ${status}`);
                }
                return;
            }

            // Existing attendance record - Update status
            let approvedBy = day.approvedBy;
            if (status === 'Approved' && !approvedBy) {
                approvedBy = prompt('Enter your name (Approved By):');
                if (!approvedBy || !approvedBy.trim()) {
                    alert('Approved By name is required');
                    return;
                }
            }

            await api.put(`/attendance/${day.attendanceId}/verify`, {
                status,
                approvedBy
            });

            // Update local state
            setDays(prevDays =>
                prevDays.map(d =>
                    d.id === dayId
                        ? {
                            ...d,
                            verificationStatus: status,
                            status: status === 'Approved' ? 'Completed' : d.status,
                            approvedBy: approvedBy
                        }
                        : d
                )
            );

            if (selectedDay?.id === dayId) {
                setSelectedDay(prev => ({
                    ...prev,
                    verificationStatus: status,
                    status: status === 'Approved' ? 'Completed' : prev.status,
                    approvedBy: approvedBy
                }));
            }

        } catch (error) {
            console.error('Error verifying attendance:', error);
            alert('Failed to update verification status');
        }
    };

    const handleSaveBatch = (formData) => {
        if (selectedBatch) {
            setBatches((batches || []).map(b => b.id === selectedBatch.id ? { ...b, ...formData } : b));
        } else {
            setBatches([...(batches || []), { id: Date.now(), ...formData }]);
        }
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="mb-6">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-sm text-gray-500 hover:text-gray-700"
                >
                    <ArrowLeftIcon className="h-4 w-4 mr-1" />
                    Back to Colleges
                </button>
            </div>

            {error && (
                <div className="mb-4 p-4 bg-red-50 text-red-800 rounded-md">
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {/* College Header Info */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">College Details</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">Details and SPOC information.</p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                    <dl className="sm:divide-y sm:divide-gray-200">
                        <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">College Name</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{college?.name || 'Loading...'}</dd>
                        </div>
                        <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Course</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{college?.course || 'N/A'}</dd>
                        </div>
                        <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">SPOC Name</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{college?.spocName || 'N/A'}</dd>
                        </div>
                        <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Contact</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{college?.spocPhone} / {college?.spocEmail}</dd>
                        </div>
                    </dl>
                </div>
            </div>

            {/* Program Progress */}
            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Program Progress</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">Overall completion status of the training program.</p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                    <div className="relative pt-1">
                        <div className="flex mb-2 items-center justify-between">
                            <div>
                                <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-indigo-600 bg-indigo-200">
                                    Progress
                                </span>
                            </div>
                            <div className="text-right">
                                <span className="text-xs font-semibold inline-block text-indigo-600">
                                    {Math.round((days.filter(d => d.status === 'Completed').length / days.length) * 100)}%
                                </span>
                            </div>
                        </div>
                        <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-indigo-200">
                            <div style={{ width: `${(days.filter(d => d.status === 'Completed').length / days.length) * 100}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-500"></div>
                        </div>
                        <p className="text-sm text-gray-500">
                            {days.filter(d => d.status === 'Completed').length} of {days.length} days completed
                        </p>
                    </div>
                </div>
            </div>

            {/* Batches Section */}
            <div className="sm:flex sm:items-center mb-6">
                <div className="sm:flex-auto">
                    <h2 className="text-xl font-semibold text-gray-900">Batches</h2>
                    <p className="mt-2 text-sm text-gray-700">Manage batches and view day details.</p>
                </div>
                {/* <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                        type="button"
                        onClick={handleAddBatch}
                        className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                    >
                        <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                        Add Batch
                    </button>
                </div> */}
            </div>

            <div className="space-y-6">
                <div className="bg-white shadow sm:rounded-lg overflow-hidden">
                    <div className="px-4 py-5 sm:px-6 flex justify-between items-center bg-gray-50">
                        <div>
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Schedule & Attendance</h3>
                            <p className="mt-1 max-w-2xl text-sm text-gray-500">
                                View daily schedule and attendance status.
                            </p>
                        </div>
                    </div>
                    <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                        <h4 className="text-sm font-medium text-gray-500 mb-4">Days (12 Columns)</h4>
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-2">
                            {days.map((day, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleDayClick(day)}
                                    className={`
                                            relative p-2 text-center border rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500
                                            ${day.status === 'Completed' ? 'bg-green-50 border-green-200' : 'bg-white border-gray-300'}
                                        `}
                                >
                                    <span className="block text-xs font-medium text-gray-900">Day {index + 1}</span>
                                    <span className="block text-xs text-gray-500 truncate">{day.date}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* <BatchModal
                open={isBatchModalOpen}
                onClose={() => setIsBatchModalOpen(false)}
                onSave={handleSaveBatch}
                initialData={selectedBatch}
            /> */}

            <DayDetailsModal
                open={isDayModalOpen}
                onClose={() => setIsDayModalOpen(false)}
                day={selectedDay}
                college={college}
                trainers={trainers}
                onVerify={handleVerification}
                onSave={async (data) => {
                    try {
                        console.log('Saving day details:', data);

                        // Map frontend fields to backend schema
                        const payload = {
                            ...data,
                            scheduledDate: data.date, // Map date -> scheduledDate
                            startTime: data.time,     // Map time -> startTime
                            endTime: data.time ?
                                (() => {
                                    const [hours, minutes] = data.time.split(':').map(Number);
                                    const endHours = (hours + 1) % 24;
                                    return `${endHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
                                })()
                                : '18:00', // Fallback
                            trainerId: data.trainerId || null
                        };

                        let scheduleId = selectedDay?.id;

                        if (selectedDay && selectedDay.id && !selectedDay.id.toString().startsWith('placeholder')) {
                            // Update existing schedule
                            console.log('Updating schedule with payload:', payload);
                            await api.put(`/schedules/${selectedDay.id}`, payload);
                        } else {
                            // Create new schedule (Day)
                            const newSchedulePayload = {
                                ...payload,
                                collegeId: id,
                                companyId: college.companyId || null,
                                courseId: college.courseId || null,
                            };
                            console.log('Creating new schedule with payload:', newSchedulePayload);
                            const response = await api.post('/schedules/create', newSchedulePayload);
                            if (response.success && response.data) {
                                scheduleId = response.data._id;
                            }
                        }

                        // Handle attendance upload if files/geoTag exist and we have a scheduleId
                        if (scheduleId && (data.attendancePdf || data.attendanceImage || data.geoTag)) {
                            console.log('Uploading attendance data...');
                            const formData = new FormData();
                            formData.append('scheduleId', scheduleId);
                            formData.append('trainerId', data.trainerId);
                            formData.append('collegeId', id);
                            formData.append('date', data.date);

                            if (data.geoTag) {
                                const parts = data.geoTag.split(',').map(s => s.trim());
                                if (parts.length >= 2) {
                                    const [lat, lng] = parts;
                                    if (lat && lng) {
                                        formData.append('latitude', lat);
                                        formData.append('longitude', lng);
                                    }
                                }
                            }
                            if (data.attendancePdf) formData.append('attendancePdf', data.attendancePdf);
                            if (data.attendanceImage) formData.append('studentsPhoto', data.attendanceImage);

                            await api.post('/attendance/admin-upload', formData, {
                                headers: { 'Content-Type': 'multipart/form-data' }
                            });
                            console.log('Attendance uploaded successfully');
                        }

                        // Refresh
                        const response = await api.get(`/colleges/${id}/details`);
                        if (response.college) {
                            setDays(response.days || []);
                        }
                        setIsDayModalOpen(false);
                    } catch (err) {
                        console.error('Error saving day details:', err);
                        alert('Failed to save day details');
                    }
                }}
                onDelete={async (dayId) => {
                    try {
                        console.log('Deleting day:', dayId);
                        await api.delete(`/schedules/${dayId}`);

                        // Refresh
                        const response = await api.get(`/colleges/${id}/details`);
                        if (response.college) {
                            setDays(response.days || []);
                        }
                        setIsDayModalOpen(false);
                        setSelectedDay(null);
                        alert('Day deleted successfully');
                    } catch (err) {
                        console.error('Error deleting day:', err);
                        alert('Failed to delete day');
                    }
                }}
            />
        </div>
    );
};

export default CollegeDetails;
