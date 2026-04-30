import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle } from 'lucide-react';
import SignatureCapture from '../../components/forms/SignatureCapture';
import LocationCapture from '../../components/forms/LocationCapture';
import MediaUpload from '../../components/forms/MediaUpload';
import scheduleService from '../../services/scheduleService';
import { getTrainerProfile } from '../../services/trainerService';
import { api } from '../../services/api'; // Direct API usage for multipart/form-data

const TrainerAttendanceSubmit = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [showSignatureModal, setShowSignatureModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [currentTrainerId, setCurrentTrainerId] = useState(null);
    const [schedules, setSchedules] = useState([]);

    const [formData, setFormData] = useState({
        scheduleId: '',
        company: '',
        course: '',
        college: '',
        dayNumber: '',
        location: null,
        attendancePDF: null,
        studentsPhoto: [],
        signature: null,
        activityPhotos: [],
        activityVideos: []
    });

    const [errors, setErrors] = useState({});

    // Load trainer profile and schedules
    // Load trainer profile and schedules
    useEffect(() => {
        const loadData = async () => {
            try {
                const profileRes = await getTrainerProfile();
                if (profileRes.data) {
                    setCurrentTrainerId(profileRes.data.id);
                    const scheduleRes = await scheduleService.getTrainerSchedule(profileRes.data.id);
                    console.log('TrainerAttendanceSubmit response:', scheduleRes);
                    setSchedules(scheduleRes.data || []);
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

    // Derived lists for dropdowns using useMemo for reactivity
    const uniqueCompanies = useMemo(() => {
        return schedules
            .map(s => s.company)
            .filter(c => c && c.id)
            .filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
    }, [schedules]);

    const filteredCourses = useMemo(() => {
        return schedules
            .filter(s => s.company?.id == formData.company)
            .map(s => s.course)
            .filter(c => c && c.id)
            .filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
    }, [schedules, formData.company]);

    const filteredColleges = useMemo(() => {
        return schedules
            .filter(s => s.company?.id == formData.company && s.course?.id == formData.course)
            .map(s => s.college)
            .filter(c => c && c.id)
            .filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
    }, [schedules, formData.company, formData.course]);

    const filteredDays = useMemo(() => {
        return schedules
            .filter(s => s.company?.id == formData.company && s.course?.id == formData.course && s.college?.id == formData.college)
            .map(s => ({ id: s.id, number: s.dayNumber, date: s.scheduledDate }));
    }, [schedules, formData.company, formData.course, formData.college]);

    useEffect(() => {
        if (formData.signature) {
            setShowSignatureModal(false);
        }
    }, [formData.signature]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newData = { ...prev, [name]: value };
            // Reset dependent fields
            if (name === 'company') { newData.course = ''; newData.college = ''; newData.dayNumber = ''; newData.scheduleId = ''; }
            if (name === 'course') { newData.college = ''; newData.dayNumber = ''; newData.scheduleId = ''; }
            if (name === 'college') { newData.dayNumber = ''; newData.scheduleId = ''; }
            if (name === 'dayNumber') {
                // Find schedule ID
                const schedule = schedules.find(s =>
                    s.company?.id == newData.company &&
                    s.course?.id == newData.course &&
                    s.college?.id == newData.college &&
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
            if (!formData.company) newErrors.company = 'Please select a company';
            if (!formData.course) newErrors.course = 'Please select a course';
            if (!formData.college) newErrors.college = 'Please select a college';
            if (!formData.dayNumber) newErrors.dayNumber = 'Please select a day';
            if (!formData.location) newErrors.location = 'Please capture your location';
            // if (!formData.attendancePDF) newErrors.attendancePDF = 'Attendance PDF is required'; // Optional for demo
            // if (formData.studentsPhoto.length === 0) newErrors.studentsPhoto = 'Geo-tagged student photo is required'; // Optional for demo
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
            console.log('Submitting Attendance - Form Data:', formData);
            console.log('Current Trainer ID:', currentTrainerId);

            const data = new FormData();
            data.append('scheduleId', String(formData.scheduleId));
            data.append('trainerId', String(currentTrainerId));
            data.append('collegeId', String(formData.college)); // College ID (UUID)
            data.append('dayNumber', String(formData.dayNumber));

            if (formData.location) {
                data.append('latitude', formData.location.latitude);
                data.append('longitude', formData.location.longitude);
                data.append('locationCapturedAt', formData.location.timestamp);
            }

            if (formData.attendancePDF) data.append('attendancePdf', formData.attendancePDF);
            if (formData.signature) {
                // Convert base64 signature to blob
                const res = await fetch(formData.signature);
                const blob = await res.blob();
                data.append('signature', blob, 'signature.png');
            }

            formData.studentsPhoto.forEach((file, index) => {
                data.append('studentsPhoto', file);
            });

            formData.activityPhotos.forEach((file, index) => {
                data.append('activityPhotos', file);
            });

            formData.activityVideos.forEach((file, index) => {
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

    if (loading) return <div>Loading...</div>;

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
                                <select name="company" value={formData.company} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2">
                                    <option value="">Select Company</option>
                                    {uniqueCompanies.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
                                </select>
                                {errors.company && <p className="mt-1 text-sm text-red-600">{errors.company}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Course</label>
                                <select name="course" value={formData.course} onChange={handleChange} disabled={!formData.company} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2">
                                    <option value="">Select Course</option>
                                    {filteredCourses.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
                                </select>
                                {errors.course && <p className="mt-1 text-sm text-red-600">{errors.course}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">College</label>
                                <select name="college" value={formData.college} onChange={handleChange} disabled={!formData.course} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2">
                                    <option value="">Select College</option>
                                    {filteredColleges.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
                                </select>
                                {errors.college && <p className="mt-1 text-sm text-red-600">{errors.college}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Day Number</label>
                                <select name="dayNumber" value={formData.dayNumber} onChange={handleChange} disabled={!formData.college} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2">
                                    <option value="">Select Day</option>
                                    {filteredDays.map(d => (<option key={d.id} value={d.number}>Day {d.number} ({d.date})</option>))}
                                </select>
                                {errors.dayNumber && <p className="mt-1 text-sm text-red-600">{errors.dayNumber}</p>}
                            </div>
                        </div>
                        <div className="border-t pt-6 space-y-4">
                            <h4 className="text-md font-medium text-gray-900">Location & Student Attendance</h4>
                            <LocationCapture onLocationCaptured={handleLocationCaptured} />
                            {errors.location && (<div className="flex items-center text-sm text-red-600"><AlertCircle className="h-4 w-4 mr-2" />{errors.location}</div>)}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium text-gray-700">Attendance List (PDF)</label>
                                </div>
                                <p className="text-xs text-gray-500 mb-2">Upload student attendance list in PDF format</p>
                                <input type="file" accept=".pdf,application/pdf" onChange={(e) => { const file = e.target.files[0]; if (file) { setFormData(prev => ({ ...prev, attendancePDF: file })); setErrors(prev => ({ ...prev, attendancePDF: '' })); } }} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
                                {formData.attendancePDF && (<p className="mt-2 text-sm text-green-600">✓ {formData.attendancePDF.name}</p>)}
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium text-gray-700">Geo-Tagged Student Photos</label>
                                </div>
                                <p className="text-xs text-gray-500 mb-2">Upload up to 3 geo-tagged photos showing the students attending this session</p>
                                <MediaUpload type="photo" maxFiles={3} onFilesSelected={(files) => { setFormData(prev => ({ ...prev, studentsPhoto: files })); setErrors(prev => ({ ...prev, studentsPhoto: '' })); }} />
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
                            {formData.signature ? (<div className="border border-gray-300 rounded-lg p-4"><img src={formData.signature} alt="Signature" className="h-24 border-b border-gray-200 mb-2" /><button onClick={() => setShowSignatureModal(true)} className="text-sm text-indigo-600 hover:text-indigo-700">Re-sign</button></div>) : (<button onClick={() => setShowSignatureModal(true)} className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500"><p className="text-sm text-gray-600">Click to add your signature</p></button>)}
                        </div>
                        <div className="border-t pt-4 space-y-4">
                            <h4 className="text-md font-medium text-gray-900">Activity Evidence (Optional)</h4>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Activity Photos (Optional)</label>
                                <p className="text-xs text-gray-500 mb-2">Additional photos of training activities</p>
                                <MediaUpload type="photo" onFilesSelected={(files) => setFormData(prev => ({ ...prev, activityPhotos: files }))} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Activity Videos (Optional)</label>
                                <p className="text-xs text-gray-500 mb-2">Videos of training activities</p>
                                <MediaUpload type="video" onFilesSelected={(files) => setFormData(prev => ({ ...prev, activityVideos: files }))} />
                            </div>
                        </div>
                    </div>
                )}
                <div className="mt-8 flex justify-between items-center">
                    {currentStep > 1 && (<button onClick={handleBack} className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Back</button>)}
                    <div className={currentStep === 1 ? 'ml-auto' : 'ml-auto flex gap-3 items-center'}>
                        {currentStep < 2 ? (<button onClick={handleNext} className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">Next</button>) : (<>{formData.signature ? (<button onClick={handleSubmit} className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700">Submit Attendance</button>) : (<div className="flex items-center text-sm text-amber-600"><AlertCircle className="h-4 w-4 mr-2" />Complete e-signature to submit</div>)}</>)}
                    </div>
                </div>
            </div>
            {showSignatureModal && (<SignatureCapture onSave={handleSignatureSave} onClose={() => setShowSignatureModal(false)} />)}
        </div>
    );
};

export default TrainerAttendanceSubmit;
