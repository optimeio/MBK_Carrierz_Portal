import { useState, useEffect } from 'react';
import { CheckCircleIcon, XCircleIcon, PlusIcon } from '@heroicons/react/24/outline';
import { getAllAttendance, createManualAttendance } from '../../services/attendanceService';
import { getTrainers } from '../../services/trainerService';
import { getColleges } from '../../services/collegeService';

const AttendanceReport = () => {
    const [attendanceData, setAttendanceData] = useState([]);
    const [trainers, setTrainers] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [showModal, setShowModal] = useState(false);
    const [newEntry, setNewEntry] = useState({
        trainerId: '',
        collegeId: '',
        date: '',
        status: 'Present',
        remarks: ''
    });

    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
        fetchDropdowns();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await getAllAttendance();
            setAttendanceData(response.data || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching attendance:', err);
            setError('Failed to fetch attendance records');
        } finally {
            setLoading(false);
        }
    };

    const fetchDropdowns = async () => {
        try {
            const [trainersRes, collegesRes] = await Promise.all([
                getTrainers(),
                getColleges()
            ]);
            setTrainers(trainersRes.data || trainersRes || []);
            setColleges(collegesRes.data || collegesRes || []);
        } catch (err) {
            console.error('Error fetching dropdown data:', err);
        }
    };

    const handleManualSubmit = async (e) => {
        e.preventDefault();
        try {
            if (!newEntry.trainerId || !newEntry.collegeId || !newEntry.date) {
                alert('Please fill in all required fields');
                return;
            }

            await createManualAttendance({
                ...newEntry,
                uploadedBy: 'admin',
                verificationStatus: 'approved'
            });

            await fetchData(); // Refresh list
            setShowModal(false);
            setNewEntry({ trainerId: '', collegeId: '', date: '', status: 'Present', remarks: '' });
            alert('Attendance entry added successfully');
        } catch (err) {
            console.error('Error creating manual attendance:', err);
            alert(err.response?.data?.message || 'Failed to create attendance entry');
        }
    };

    // Aggregate data for summary view
    const summaryData = Object.values(attendanceData.reduce((acc, curr) => {
        const trainerName = curr.trainerId?.userId?.name || curr.trainerId?.name || 'Unknown Trainer';
        const trainerId = curr.trainerId?.trainerId || 'N/A';
        const collegeName = curr.collegeId?.name || 'N/A';
        const key = `${trainerName}-${collegeName}`;

        if (!acc[key]) {
            acc[key] = {
                id: key,
                trainer: trainerName,
                trainerId: trainerId,
                college: collegeName,
                totalPresent: 0,
                totalAbsent: 0,
                totalDays: 0
            };
        }

        acc[key].totalDays++;

        // Check normalized status
        const status = (curr.status || '').toLowerCase();
        if (status === 'present') {
            acc[key].totalPresent++;
        } else {
            acc[key].totalAbsent++;
        }
        return acc;
    }, {}));

    // Filter summary data based on search
    const filteredSummary = summaryData.filter(item => 
        item.trainer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.college.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.trainerId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const [selectedDetails, setSelectedDetails] = useState(null);

    const handleViewDetails = (record) => {
        setSelectedDetails(record);
    };

    const handleCloseDetails = () => {
        setSelectedDetails(null);
    };

    const filteredDetails = selectedDetails
        ? attendanceData.filter(record => {
            const name = record.trainerId?.userId?.name || record.trainerId?.name || 'Unknown Trainer';
            const college = record.collegeId?.name || 'N/A';
            return name === selectedDetails.trainer && college === selectedDetails.college;
        })
        : [];

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">Attendance Report</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Overview of trainer attendance. Click on "Present Days" to view detailed records.
                    </p>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                        onClick={() => setShowModal(true)}
                        type="button"
                        className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                    >
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Manual Entry
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className="mt-4 sm:max-w-md">
                <input
                    type="text"
                    placeholder="Search by Trainer, ID, or College..."
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="mt-8 text-center text-gray-500">Loading attendance data...</div>
            ) : error ? (
                <div className="mt-8 text-center text-red-500">{error}</div>
            ) : (
                <div className="mt-8 flex flex-col">
                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                Trainer Name
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Trainer ID
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                College
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Total Days
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Present Days
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Absent Days
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {filteredSummary.length === 0 ? (
                                            <tr>
                                                <td colSpan="7" className="px-3 py-4 text-sm text-gray-500 text-center">
                                                    No attendance records found matching your search
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredSummary.map((record, index) => (
                                                <tr key={index}>
                                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                        {record.trainer}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm font-medium text-gray-900">
                                                        {record.trainerId}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        {record.college}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{record.totalDays}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        <button
                                                            onClick={() => handleViewDetails(record)}
                                                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 hover:bg-green-200 cursor-pointer underline"
                                                        >
                                                            {record.totalPresent} (View Details)
                                                        </button>
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                            {record.totalAbsent}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        <button
                                                            onClick={() => handleViewDetails(record)}
                                                            className="text-indigo-600 hover:text-indigo-900"
                                                        >
                                                            View Report
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Details Modal */}
            {selectedDetails && (
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900">Attendance Details: {selectedDetails.trainer} @ {selectedDetails.college}</h3>
                            <button onClick={handleCloseDetails} className="text-gray-400 hover:text-gray-500">
                                <span className="sr-only">Close</span>
                                <XCircleIcon className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="mt-4 flex flex-col">
                            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                                <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                                    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                        <table className="min-w-full divide-y divide-gray-300">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Date</th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Time</th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Method</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200 bg-white">
                                                {filteredDetails.map((record) => (
                                                    <tr key={record._id || record.id}>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                            {new Date(record.date).toLocaleDateString()}
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                            {record.checkInTime || '-'} {record.checkOutTime ? ` - ${record.checkOutTime}` : ''}
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                            <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${record.status === 'Present' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                                {record.status}
                                                            </span>
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                            {record.isManualEntry ? 'Manual' : 'App'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <button
                                type="button"
                                onClick={handleCloseDetails}
                                className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:text-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Manual Entry Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Manual Attendance Entry</h3>
                        <form onSubmit={handleManualSubmit}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Trainer</label>
                                    <select
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                        value={newEntry.trainerId}
                                        onChange={(e) => setNewEntry({ ...newEntry, trainerId: e.target.value })}
                                    >
                                        <option value="">Select Trainer</option>
                                        {trainers.map(t => (
                                            <option key={t.id || t._id} value={t.id || t._id}>
                                                {t.userId?.name || t.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">College</label>
                                    <select
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                        value={newEntry.collegeId}
                                        onChange={(e) => setNewEntry({ ...newEntry, collegeId: e.target.value })}
                                    >
                                        <option value="">Select College</option>
                                        {colleges.map(c => (
                                            <option key={c.id || c._id} value={c.id || c._id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                        value={newEntry.date}
                                        onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Status</label>
                                    <select
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                        value={newEntry.status}
                                        onChange={(e) => setNewEntry({ ...newEntry, status: e.target.value })}
                                    >
                                        <option value="Present">Present</option>
                                        <option value="Absent">Absent</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Remarks</label>
                                    <textarea
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                        value={newEntry.remarks}
                                        onChange={(e) => setNewEntry({ ...newEntry, remarks: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="mt-5 sm:mt-6 flex space-x-3">
                                <button
                                    type="submit"
                                    className="inline-flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:text-sm"
                                >
                                    Add Entry
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceReport;
