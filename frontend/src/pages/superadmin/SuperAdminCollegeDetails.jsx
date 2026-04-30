import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import DayDetailsModal from '../../components/modals/DayDetailsModal';
import { api } from '../../services/api';

const SuperAdminCollegeDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [college, setCollege] = useState(null);
    const [days, setDays] = useState([]);
    const [trainers, setTrainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const response = await api.get(`/colleges/${id}/details`);
                if (response.college) {
                    setCollege(response.college);
                    setDays(response.days || []);
                    setTrainers(response.trainers || []);
                }
            } catch (err) {
                console.warn('Error fetching college details, falling back to mock data:', err);
                // Mock Data Fallback
                const mockDays = Array.from({ length: 12 }, (_, i) => ({
                    id: i + 1,
                    dayNumber: i + 1,
                    date: new Date(Date.now() + i * 86400000).toLocaleDateString(),
                    status: i < 4 ? 'Completed' : 'Pending',
                    verificationStatus: i < 4 ? 'Approved' : 'Pending',
                    attendanceId: i < 4 ? `att-${i}` : null
                }));

                setCollege({
                    name: 'Tech Engineering College (Mock)',
                    city: 'Delhi',
                    zone: 'North',
                    collegeSpoc: 'Dr. Smith',
                    companySpoc: 'John Doe'
                });
                setDays(mockDays);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchDetails();
        }
    }, [id]);

    const [selectedDay, setSelectedDay] = useState(null);
    const [isDayModalOpen, setIsDayModalOpen] = useState(false);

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

                // Validation: Ensure Trainer and Date are present
                if (!day.trainerId) {
                    console.error('Validation failed: Missing Trainer', day);
                    alert('Cannot verify: Missing Trainer. Please edit the day details to assign a Trainer.');
                    return;
                }
                if (!day.date) {
                    console.error('Validation failed: Missing Date', day);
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
                    verificationStatus: status.toLowerCase(),
                    approvedBy: approvedBy,
                    remarks: 'Manual verification by admin',
                    studentsPresent: 0,
                    studentsAbsent: 0
                };


                const response = await api.post('/attendance/manual', payload);

                if (response.success) {
                    // Refresh data to get the new attendance ID
                    const detailsRes = await api.get(`/colleges/${id}/details`);
                    if (detailsRes.college) {
                        setDays(detailsRes.days || []);
                    }
                    alert(`Attendance manually ${status.toLowerCase()} successfully`);
                }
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

            // Existing logic for updating verification
            await api.put(`/attendance/${day.attendanceId}/verify`, {
                status: status.toLowerCase(),
                approvedBy: approvedBy,
                verifiedBy: 'admin-uuid-placeholder'
            });

            // Refresh data to ensure consistency
            const detailsRes = await api.get(`/colleges/${id}/details`);
            if (detailsRes.college) {
                setDays(detailsRes.days || []);
                // Also update selectedDay from the fresh data
                const updatedDay = detailsRes.days.find(d => d.id === dayId);
                if (updatedDay) {
                    setSelectedDay(updatedDay);
                }
            }
            alert(`Attendance ${status.toLowerCase()} successfully`);
        } catch (err) {
            console.error('Error verifying attendance:', err);
            alert('Failed to update verification status: ' + (err.response?.data?.message || err.message));
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
    if (!college) return <div className="p-8 text-center">College not found</div>;

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-8">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
                >
                    <ArrowLeftIcon className="h-5 w-5 mr-2" />
                    Back
                </button>
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <div className="px-4 py-5 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">College Details</h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500">View daily activities and attendance verification status.</p>
                    </div>
                    <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                        <dl className="sm:divide-y sm:divide-gray-200">
                            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">College Name</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{college.name}</dd>
                            </div>
                            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Location</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{college.city}, {college.zone} Zone</dd>
                            </div>
                            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">College SPOC</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{college.collegeSpoc}</dd>
                            </div>
                            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Company SPOC</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{college.companySpoc}</dd>
                            </div>
                        </dl>
                    </div>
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

            {/* Days Grid */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-medium text-gray-900">Training Schedule (12 Days)</h2>
                    <button
                        onClick={() => {
                            setSelectedDay(null);
                            setIsDayModalOpen(true);
                        }}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Add Day
                    </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {days.map((day) => (
                        <div
                            key={day.id}
                            onClick={() => handleDayClick(day)}
                            className={`relative rounded-lg border p-4 shadow-sm flex flex-col items-center justify-center cursor-pointer hover:shadow-md transition-shadow ${day.status === 'Completed' ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
                                }`}
                        >
                            <span className={`text-lg font-bold ${day.status === 'Completed' ? 'text-green-700' : 'text-gray-900'}`}>
                                Day {day.dayNumber}
                            </span>
                            <span className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${day.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                {day.status}
                            </span>
                            {/* Verification Status Badge */}
                            <span className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${day.verificationStatus?.toLowerCase() === 'approved' ? 'bg-green-100 text-green-800' :
                                day.verificationStatus?.toLowerCase() === 'rejected' ? 'bg-red-100 text-red-800' :
                                    'bg-yellow-100 text-yellow-800'
                                }`}>
                                {day.verificationStatus}
                            </span>
                            <p className="mt-2 text-xs text-gray-500">{day.date}</p>
                            {day.verificationStatus?.toLowerCase() === 'approved' && day.approvedBy && (
                                <p className="mt-1 text-xs text-green-600 font-medium truncate w-full text-center px-2">
                                    By: {day.approvedBy}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <DayDetailsModal
                open={isDayModalOpen}
                onClose={() => setIsDayModalOpen(false)}
                day={selectedDay}
                trainers={trainers}
                onVerify={handleVerification}
                onSave={async (data) => {
                    try {


                        // Map frontend fields to backend schema
                        const payload = {
                            ...data,
                            scheduledDate: data.date, // Map date -> scheduledDate
                            startTime: data.time,     // Map time -> startTime
                            endTime: data.time ?
                                // Default endTime to 1 hour after startTime if not provided
                                (() => {
                                    const [hours, minutes] = data.time.split(':').map(Number);
                                    const endHours = (hours + 1) % 24;
                                    return `${endHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
                                })()
                                : '18:00', // Fallback
                            trainerId: data.trainerId || null
                        };

                        let scheduleId = selectedDay?.id;

                        if (selectedDay && selectedDay.id) {
                            // Update existing schedule

                            await api.put(`/schedules/${selectedDay.id}`, payload);
                        } else {
                            // Create new schedule (Day)
                            const newSchedulePayload = {
                                ...payload,
                                collegeId: id,
                                companyId: college.companyId || null,
                                courseId: college.courseId || null,
                            };

                            const response = await api.post('/schedules', newSchedulePayload);
                            if (response.success && response.data) {
                                scheduleId = response.data._id || response.data.id;
                            }
                        }

                        // Handle attendance upload/update if scheduleId exists
                        if (scheduleId) {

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
                            if (data.geoTagImages && data.geoTagImages.length > 0) {
                                data.geoTagImages.forEach(file => {
                                    formData.append('checkOutGeoImage', file);
                                });
                            } else if (data.geoTagImage) {
                                // Fallback for single image if needed
                                formData.append('checkOutGeoImage', data.geoTagImage);
                            }

                            if (data.verificationStatus) formData.append('verificationStatus', data.verificationStatus);
                            if (data.geoVerificationStatus) formData.append('geoVerificationStatus', data.geoVerificationStatus);

                            await api.post('/attendance/admin-upload', formData, {
                                headers: { 'Content-Type': 'multipart/form-data' }
                            });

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

export default SuperAdminCollegeDetails;
