import React, { useState, useEffect } from 'react';
import { Calendar, Search, User, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';

const Scheduler = () => {
    const [companies, setCompanies] = useState([]);
    const [courses, setCourses] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [batches, setBatches] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [trainers, setTrainers] = useState([]);
    const [filteredTrainers, setFilteredTrainers] = useState([]);
    const [trainerSearch, setTrainerSearch] = useState('');

    const [selectedCompany, setSelectedCompany] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedCollege, setSelectedCollege] = useState('');
    const [selectedBatch, setSelectedBatch] = useState('');

    const [loading, setLoading] = useState(true);
    const [assignModal, setAssignModal] = useState({ show: false, scheduleId: null });
    const [assignData, setAssignData] = useState({
        trainerId: '',
        scheduledDate: '',
        startTime: '09:00',
        endTime: '17:00'
    });

    useEffect(() => {
        fetchAssociations();
        fetchTrainers();
    }, []);

    useEffect(() => {
        if (trainerSearch.trim() === '') {
            setFilteredTrainers(trainers);
        } else {
            const filtered = trainers.filter(t =>
                t.User?.name.toLowerCase().includes(trainerSearch.toLowerCase()) ||
                t.specialization?.toLowerCase().includes(trainerSearch.toLowerCase())
            );
            setFilteredTrainers(filtered);
        }
    }, [trainerSearch, trainers]);

    useEffect(() => {
        if (selectedCompany && selectedCourse && selectedCollege) {
            fetchBatches();
        }
    }, [selectedCompany, selectedCourse, selectedCollege]);

    useEffect(() => {
        if (selectedBatch) {
            fetchSchedules(selectedBatch);
        }
    }, [selectedBatch]);

    const fetchAssociations = async () => {
        try {
            const response = await api.get('/schedules/associations/all');
            if (response.data.success) {
                setCompanies(response.data.data.companies);
                setCourses(response.data.data.courses);
                setColleges(response.data.data.colleges);
            }
        } catch (error) {
            console.error('Error fetching associations:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchBatches = async () => {
        try {
            const response = await api.get('/batches');
            if (response.data.success) {
                const filtered = response.data.batches.filter(b =>
                    b.companyId == selectedCompany &&
                    b.courseId == selectedCourse &&
                    b.collegeId == selectedCollege
                );
                setBatches(filtered);
            }
        } catch (error) {
            console.error('Error fetching batches:', error);
        }
    };

    const fetchTrainers = async () => {
        try {
            const response = await api.get('/trainers');
            if (response.data.success) {
                setTrainers(response.data.data);
                setFilteredTrainers(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching trainers:', error);
        }
    };

    const fetchSchedules = async (batchId) => {
        try {
            const response = await api.get(`/batches/${batchId}`);
            if (response.data.success) {
                const sortedSchedules = response.data.batch.schedules.sort((a, b) => a.dayNumber - b.dayNumber);
                setSchedules(sortedSchedules);
            }
        } catch (error) {
            console.error('Error fetching schedules:', error);
        }
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put(`/schedules/${assignModal.scheduleId}/assign`, assignData);
            if (response.data.success) {
                setAssignModal({ show: false, scheduleId: null });
                fetchSchedules(selectedBatch);
                alert('Trainer assigned successfully');
            }
        } catch (error) {
            console.error('Error assigning trainer:', error);
            alert('Failed to assign trainer');
        }
    };

    const openAssignModal = (schedule) => {
        setAssignModal({ show: true, scheduleId: schedule.id });
        setAssignData({
            trainerId: schedule.trainerId || '',
            scheduledDate: schedule.scheduledDate ? schedule.scheduledDate.split('T')[0] : '',
            startTime: schedule.startTime || '09:00',
            endTime: schedule.endTime || '17:00'
        });
    };

    const handleCompanyChange = (companyId) => {
        setSelectedCompany(companyId);
        setSelectedCourse('');
        setSelectedCollege('');
        setSelectedBatch('');
        setBatches([]);
        setSchedules([]);
    };

    const handleCourseChange = (courseId) => {
        setSelectedCourse(courseId);
        setSelectedCollege('');
        setSelectedBatch('');
        setBatches([]);
        setSchedules([]);
    };

    const handleCollegeChange = (collegeId) => {
        setSelectedCollege(collegeId);
        setSelectedBatch('');
        setSchedules([]);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Scheduler</h1>
                    <p className="text-gray-500">Select Company → Course → College → Batch → Assign Trainers</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Trainer List */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                            <h2 className="text-lg font-medium text-gray-900">All Trainers</h2>
                        </div>

                        {/* Search */}
                        <div className="p-4 border-b border-gray-200">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search trainers..."
                                    value={trainerSearch}
                                    onChange={(e) => setTrainerSearch(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                        </div>

                        {/* Trainer List */}
                        <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                            {filteredTrainers.length === 0 ? (
                                <div className="p-4 text-center text-gray-500 text-sm">
                                    {trainerSearch ? 'No trainers found' : 'No trainers available'}
                                </div>
                            ) : (
                                filteredTrainers.map((trainer) => (
                                    <div key={trainer.id} className="p-4 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-start">
                                            <div className="flex-shrink-0">
                                                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                                    <User className="w-5 h-5 text-indigo-600" />
                                                </div>
                                            </div>
                                            <div className="ml-3 flex-1">
                                                <p className="text-sm font-medium text-gray-900">
                                                    {trainer.User?.name || 'Unknown'}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {trainer.specialization || 'No specialization'}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    {trainer.phone || 'No phone'}
                                                </p>
                                                <span className={`inline-flex mt-1 px-2 py-0.5 text-xs font-medium rounded-full ${trainer.verificationStatus === 'verified'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {trainer.verificationStatus || 'pending'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column - Hierarchical Selection & Schedule */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Hierarchical Selection */}
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Company Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Company</label>
                                <select
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    value={selectedCompany}
                                    onChange={(e) => handleCompanyChange(e.target.value)}
                                >
                                    <option value="">Select Company</option>
                                    {companies.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Course Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Course</label>
                                <select
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    value={selectedCourse}
                                    onChange={(e) => handleCourseChange(e.target.value)}
                                    disabled={!selectedCompany}
                                >
                                    <option value="">Select Course</option>
                                    {courses.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* College Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">College</label>
                                <select
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    value={selectedCollege}
                                    onChange={(e) => handleCollegeChange(e.target.value)}
                                    disabled={!selectedCourse}
                                >
                                    <option value="">Select College</option>
                                    {colleges.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Batch Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Batch</label>
                                <select
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    value={selectedBatch}
                                    onChange={(e) => setSelectedBatch(e.target.value)}
                                    disabled={!selectedCollege}
                                >
                                    <option value="">Select Batch</option>
                                    {batches.map(b => (
                                        <option key={b.id} value={b.id}>{b.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Schedule List */}
                    {selectedBatch && schedules.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                                <h2 className="text-lg font-medium text-gray-900">Batch Schedule - Days</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Day</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trainer</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {schedules.map((schedule) => (
                                            <tr key={schedule.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">Day {schedule.dayNumber}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">
                                                        {schedule.scheduledDate ? new Date(schedule.scheduledDate).toLocaleDateString() : 'Unscheduled'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        {schedule.trainer ? (
                                                            <>
                                                                <User className="w-4 h-4 mr-2 text-gray-400" />
                                                                <span className="text-sm text-gray-900">{schedule.trainer.User?.name}</span>
                                                            </>
                                                        ) : (
                                                            <span className="text-sm text-gray-400 italic">Unassigned</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">
                                                        {schedule.startTime} - {schedule.endTime}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${schedule.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                                            schedule.status === 'Scheduled' ? 'bg-blue-100 text-blue-800' :
                                                                'bg-gray-100 text-gray-800'}`}>
                                                        {schedule.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <button
                                                        onClick={() => openAssignModal(schedule)}
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        {schedule.trainerId ? 'Edit' : 'Assign'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Assign Modal */}
            {assignModal.show && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl max-w-md w-full p-6">
                        <h2 className="text-xl font-bold mb-4">Assign Trainer</h2>
                        <form onSubmit={handleAssign} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Trainer</label>
                                <select
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    value={assignData.trainerId}
                                    onChange={(e) => setAssignData({ ...assignData, trainerId: e.target.value })}
                                >
                                    <option value="">Select Trainer</option>
                                    {trainers.map(t => (
                                        <option key={t.id} value={t.id}>{t.User?.name} ({t.specialization})</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                    value={assignData.scheduledDate}
                                    onChange={(e) => setAssignData({ ...assignData, scheduledDate: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                        value={assignData.startTime}
                                        onChange={(e) => setAssignData({ ...assignData, startTime: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                                    <input
                                        type="time"
                                        required
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                        value={assignData.endTime}
                                        onChange={(e) => setAssignData({ ...assignData, endTime: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end space-x-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setAssignModal({ show: false, scheduleId: null })}
                                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                                >
                                    Save Assignment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Scheduler;
