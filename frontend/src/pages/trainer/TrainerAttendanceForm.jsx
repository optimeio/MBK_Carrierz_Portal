import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle } from 'lucide-react';
import SignatureCapture from '../../components/forms/SignatureCapture';
import LocationCapture from '../../components/forms/LocationCapture';
import MediaUpload from '../../components/forms/MediaUpload';
import scheduleService from '../../services/scheduleService';
import { getTrainerProfile } from '../../services/trainerService';
import { api } from '../../services/api';

const TrainerAttendanceForm = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [showSignatureModal, setShowSignatureModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [currentTrainerId, setCurrentTrainerId] = useState(null);
    const [schedules, setSchedules] = useState([]);

    // Flat dropdown options
    const [companies, setCompanies] = useState([]);
    const [courses, setCourses] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [days, setDays] = useState([]);

    const [formData, setFormData] = useState({
        companyId: '',
        courseId: '',
        collegeId: '',
        dayNumber: '',
        scheduleId: '',
        studentsPresent: '',
        studentsAbsent: '',
        location: null,
        attendancePDF: null,
        studentsPhoto: [],
        signature: null,
        activityPhotos: [],
        activityVideos: []
    });

    const [errors, setErrors] = useState({});

    // Load trainer profile and schedules
    useEffect(() => {
        const loadData = async () => {
            try {
                const profileRes = await getTrainerProfile();
                if (profileRes.data) {
                    setCurrentTrainerId(profileRes.data.id);
                    const scheduleRes = await scheduleService.getTrainerSchedule(profileRes.data.id);
                    console.log('Loaded schedules:', scheduleRes);

                    // Transform to flat structure like TrainerSchedule does
                    const flatSchedules = (scheduleRes.data || []).map(s => ({
                        id: s.id,
                        companyId: s.company?.id || s.Batch?.Company?.id,
                        companyName: s.company?.name || s.Batch?.Company?.name || '',
                        courseId: s.course?.id || s.Batch?.Course?.id,
                        courseName: s.course?.name || s.Batch?.Course?.name || '',
                        collegeId: s.college?.id || s.Batch?.College?.id,
                        collegeName: s.college?.name || s.Batch?.College?.name || '',
                        dayNumber: s.dayNumber,
                        scheduledDate: s.scheduledDate,
                        startTime: s.startTime,
                        endTime: s.endTime
                    }));

                    setSchedules(flatSchedules);

                    // Extract unique companies immediately
                    const uniqueCompanies = [];
                    const companyIds = new Set();
                    flatSchedules.forEach(s => {
                        if (s.companyId && !companyIds.has(s.companyId)) {
                            companyIds.add(s.companyId);
                            uniqueCompanies.push({ id: s.companyId, name: s.companyName });
                        }
                    });
                    setCompanies(uniqueCompanies);
                }
            } catch (err) {
                console.error('Error loading data:', err);
                alert('Failed to load profile or schedules');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    // Update dropdown options when selection changes
    useEffect(() => {
        if (formData.companyId) {
            // Filter courses for selected company
            const filtered = schedules.filter(s => s.companyId == formData.companyId);
            const uniqueCourses = [];
            const courseIds = new Set();
            filtered.forEach(s => {
                if (s.courseId && !courseIds.has(s.courseId)) {
                    courseIds.add(s.courseId);
                    uniqueCourses.push({ id: s.courseId, name: s.courseName });
                }
            });
            setCourses(uniqueCourses);
        } else {
            setCourses([]);
        }
    }, [formData.companyId, schedules]);

    useEffect(() => {
        if (formData.courseId) {
            // Filter colleges for selected company + course
            const filtered = schedules.filter(s =>
                s.companyId == formData.companyId &&
                s.courseId == formData.courseId
            );
            const uniqueColleges = [];
            const collegeIds = new Set();
            filtered.forEach(s => {
                if (s.collegeId && !collegeIds.has(s.collegeId)) {
                    collegeIds.add(s.collegeId);
                    uniqueColleges.push({ id: s.collegeId, name: s.collegeName });
                }
            });
            setColleges(uniqueColleges);
        } else {
            setColleges([]);
        }
    }, [formData.courseId, schedules, formData.companyId]);

    useEffect(() => {
        if (formData.collegeId) {
            // Filter days for selected company + course + college
            const filtered = schedules.filter(s =>
                s.companyId == formData.companyId &&
                s.courseId == formData.courseId &&
                s.collegeId == formData.collegeId
            );
            const dayOptions = filtered.map(s => ({
                id: s.id,
                number: s.dayNumber,
                date: s.scheduledDate ? new Date(s.scheduledDate).toLocaleDateString() : 'Unscheduled'
            }));
            setDays(dayOptions);
        } else {
            setDays([]);
        }
    }, [formData.collegeId, schedules, formData.companyId, formData.courseId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newData = { ...prev, [name]: value };

            // Reset dependent fields
            if (name === 'companyId') {
                newData.courseId = '';
                newData.collegeId = '';
                newData.dayNumber = '';
                newData.scheduleId = '';
            }
            if (name === 'courseId') {
                newData.collegeId = '';
                newData.dayNumber = '';
                newData.scheduleId = '';
            }
            if (name === 'collegeId') {
                newData.dayNumber = '';
                newData.scheduleId = '';
            }
            if (name === 'dayNumber') {
                // Find schedule ID
                const schedule = schedules.find(s =>
                    s.companyId == newData.companyId &&
                    s.courseId == newData.courseId &&
                    s.collegeId == newData.collegeId &&
                    s.dayNumber == value
                );
                newData.scheduleId = schedule ? schedule.id : '';
            }

            return newData;
        });
        setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleLocationCaptured = (locationData) => {
        setFormData(prev => ({ ...prev, location: locationData }));
        setErrors(prev => ({ ...prev, location: '' }));
    };

    const handleSignatureSave = (signatureData) => {
        setFormData(prev => ({ ...prev, signature: signatureData }));
        setShowSignatureModal(false);
        setErrors(prev => ({ ...prev, signature: '' }));
    };

    const validateStep = (step) => {
        const newErrors = {};

        if (step === 1) {
            if (!formData.companyId) newErrors.companyId = 'Please select a company';
            if (!formData.courseId) newErrors.courseId = 'Please select a course';
            if (!formData.collegeId) newErrors.collegeId = 'Please select a college';
            if (!formData.dayNumber) newErrors.dayNumber = 'Please select a day';
            if (!formData.studentsPresent) newErrors.studentsPresent = 'Please enter students present';
            if (!formData.studentsAbsent) newErrors.studentsAbsent = 'Please enter students absent';
            if (!formData.location) newErrors.location = 'Please capture your location';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        setCurrentStep(prev => prev - 1);
    };

    const handleSubmit = async () => {
        try {
            console.log('Submitting Attendance:', formData);

            const data = new FormData();
            data.append('scheduleId', String(formData.scheduleId));
            data.append('trainerId', String(currentTrainerId));
            data.append('collegeId', String(formData.collegeId));
            data.append('dayNumber', String(formData.dayNumber));
            data.append('studentsPresent', String(formData.studentsPresent));
            data.append('studentsAbsent', String(formData.studentsAbsent));

            if (formData.location) {
                data.append('latitude', formData.location.latitude);
                data.append('longitude', formData.location.longitude);
                data.append('locationCapturedAt', formData.location.timestamp);
            }

            if (formData.attendancePDF) data.append('attendancePdf', formData.attendancePDF);
            if (formData.signature) {
                const res = await fetch(formData.signature);
                const blob = await res.blob();
                data.append('signature', blob, 'signature.png');
            }

            formData.studentsPhoto.forEach(file => {
                data.append('studentsPhoto', file);
            });

            formData.activityPhotos.forEach(file => {
                data.append('activityPhotos', file);
            });

            formData.activityVideos.forEach(file => {
                data.append('activityVideos', file);
            });

            await api.post('/attendance/submit', data);

            alert('Attendance submitted successfully!\nSPOC Admin will be notified for verification.');
            navigate('/trainer/dashboard');
        } catch (error) {
            console.error('Error submitting attendance:', error);
            alert('Failed to submit attendance: ' + (error.response?.data?.message || error.message));
        }
    };

    if (loading) return <div className="px-4 sm:px-6 lg:px-8 py-8"><p>Loading...</p></div>;

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Submit Attendance</h1>
                <p className="mt-1 text-sm text-gray-500">Complete both steps to submit your daily attendance</p>
            </div>

            <div className="mb-8">
                <nav aria-label="Progress">
                    <ol className="flex items-center">
                        {[{ id: 1, name: 'Location & Student Photo' }, { id: 2, name: 'E-Signature & Submit' }].map((step, index) => (
                            <li key={step.id} className={`relative ${index !== 1 ? 'pr-8 sm:pr-20 flex-1' : ''}`}>
                                <div className="flex items-center">
                                    <div className={`relative flex h-8 w-8 items-center justify-center rounded-full ${currentStep > step.id ? 'bg-indigo-600' : currentStep === step.id ? 'border-2 border-indigo-600 bg-white' : 'border-2 border-gray-300 bg-white'}`}>
                                        {currentStep > step.id ? <CheckCircle className="h-5 w-5 text-white" /> : <span className={`h-2.5 w-2.5 rounded-full ${currentStep === step.id ? 'bg-indigo-600' : 'bg-gray-300'}`} />}
                                    </div>
                                    <span className="ml-3 text-sm font-medium text-gray-900">{step.name}</span>
                                </div>
                                {index !== 1 && (<div className="absolute top-4 left-4 -ml-px mt-0.5 h-0.5 w-full bg-gray-300" />)}
                            </li>
                        ))}
                    </ol>
                </nav>
            </div>

            <div className="bg-white shadow sm:rounded-lg p-6">
                {currentStep === 1 && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-medium text-gray-900">Training Details & Location</h3>
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Company</label>
                                <select name="companyId" value={formData.companyId} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2">
                                    <option value="">Select Company</option>
                                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                {errors.companyId && <p className="mt-1 text-sm text-red-600">{errors.companyId}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Course</label>
                                <select name="courseId" value={formData.courseId} onChange={handleChange} disabled={!formData.companyId} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2">
                                    <option value="">Select Course</option>
                                    {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                {errors.courseId && <p className="mt-1 text-sm text-red-600">{errors.courseId}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">College</label>
                                <select name="collegeId" value={formData.collegeId} onChange={handleChange} disabled={!formData.courseId} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2">
                                    <option value="">Select College</option>
                                    {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                {errors.collegeId && <p className="mt-1 text-sm text-red-600">{errors.collegeId}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Day Number</label>
                                <select name="dayNumber" value={formData.dayNumber} onChange={handleChange} disabled={!formData.collegeId} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2">
                                    <option value="">Select Day</option>
                                    {days.map(d => <option key={d.id} value={d.number}>Day {d.number} ({d.date})</option>)}
                                </select>
                                {errors.dayNumber && <p className="mt-1 text-sm text-red-600">{errors.dayNumber}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Students Present</label>
                                    <input
                                        type="number"
                                        name="studentsPresent"
                                        value={formData.studentsPresent}
                                        onChange={handleChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    />
                                    {errors.studentsPresent && <p className="mt-1 text-sm text-red-600">{errors.studentsPresent}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Students Absent</label>
                                    <input
                                        type="number"
                                        name="studentsAbsent"
                                        value={formData.studentsAbsent}
                                        onChange={handleChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    />
                                    {errors.studentsAbsent && <p className="mt-1 text-sm text-red-600">{errors.studentsAbsent}</p>}
                                </div>
                            </div>
                        </div>
                        <div className="border-t pt-6 space-y-4">
                            <h4 className="text-md font-medium text-gray-900">Location & Student Attendance</h4>
                            <LocationCapture onLocationCaptured={handleLocationCaptured} />
                            {errors.location && (<div className="flex items-center text-sm text-red-600"><AlertCircle className="h-4 w-4 mr-2" />{errors.location}</div>)}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Attendance List (PDF)</label>
                                <input type="file" accept=".pdf" onChange={(e) => { const file = e.target.files[0]; if (file) setFormData(prev => ({ ...prev, attendancePDF: file })); }} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
                                {formData.attendancePDF && (<p className="mt-2 text-sm text-green-600">✓ {formData.attendancePDF.name}</p>)}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Geo-Tagged Student Photos</label>
                                <MediaUpload type="photo" maxFiles={3} onFilesSelected={(files) => setFormData(prev => ({ ...prev, studentsPhoto: files }))} />
                            </div>
                        </div>
                    </div>
                )}
                {currentStep === 2 && (
                    <div className="space-y-6">
                        <h3 className="text-lg font-medium text-gray-900">E-Signature & Activity Evidence</h3>
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-gray-700">E-Signature (Required)</label>
                                <span className="text-xs text-red-600 font-medium">* Required to submit</span>
                            </div>
                            {formData.signature ? (
                                <div className="border border-gray-300 rounded-lg p-4">
                                    <img src={formData.signature} alt="Signature" className="h-24 border-b border-gray-200 mb-2" />
                                    <button onClick={() => setShowSignatureModal(true)} className="text-sm text-indigo-600 hover:text-indigo-700">Re-sign</button>
                                </div>
                            ) : (
                                <button onClick={() => setShowSignatureModal(true)} className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500">
                                    <p className="text-sm text-gray-600">Click to add your signature</p>
                                </button>
                            )}
                        </div>
                        <div className="border-t pt-4 space-y-4">
                            <h4 className="text-md font-medium text-gray-900">Activity Evidence (Optional)</h4>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Activity Photos</label>
                                <MediaUpload type="photo" onFilesSelected={(files) => setFormData(prev => ({ ...prev, activityPhotos: files }))} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Activity Videos</label>
                                <MediaUpload type="video" onFilesSelected={(files) => setFormData(prev => ({ ...prev, activityVideos: files }))} />
                            </div>
                        </div>
                    </div>
                )}
                <div className="mt-8 flex justify-between items-center">
                    {currentStep > 1 && (<button onClick={handleBack} className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Back</button>)}
                    <div className={currentStep === 1 ? 'ml-auto' : 'ml-auto flex gap-3 items-center'}>
                        {currentStep < 2 ? (
                            <button onClick={handleNext} className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">Next</button>
                        ) : (
                            <>
                                {formData.signature ? (
                                    <button onClick={handleSubmit} className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700">Submit Attendance</button>
                                ) : (
                                    <div className="flex items-center text-sm text-amber-600"><AlertCircle className="h-4 w-4 mr-2" />Complete e-signature to submit</div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
            {showSignatureModal && (<SignatureCapture onSave={handleSignatureSave} onClose={() => setShowSignatureModal(false)} />)}
        </div>
    );
};

export default TrainerAttendanceForm;
