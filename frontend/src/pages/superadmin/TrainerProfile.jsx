import { useState, Fragment } from 'react';
import { useParams } from 'react-router-dom';
import { Tab, Dialog, Transition } from '@headlessui/react';
import { UserCircleIcon, IdentificationIcon, DocumentChartBarIcon, CreditCardIcon, PlusIcon, XMarkIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import scheduleService from '../../services/scheduleService';
import { getTrainer, uploadDocument } from '../../services/trainerService';

function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

const TrainerProfile = () => {
    const { id } = useParams();

    const [trainer, setTrainer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [uploadingDoc, setUploadingDoc] = useState(null);

    // Fetch trainer details
    const fetchTrainerDetails = async () => {
        try {
            setLoading(true);
            const response = await getTrainer(id);
            const data = response.data.data || response.data;

            const getDocUrl = (path) => {
                if (!path) return null;
                if (path.startsWith('http')) return path;
                return `http://localhost:5001${path}`;
            };

            setTrainer({
                id: data.id,
                name: data.name,
                email: data.email,
                phone: data.phone,
                address: data.address || 'N/A',
                college: data.colleges?.map(c => c.name).join(', ') || 'No College Assigned',
                status: data.verificationStatus === 'verified' ? 'Active' : 'Pending',
                resume: getDocUrl(data.documents?.resume?.file),
                kyc: {
                    aadhaar: 'N/A',
                    aadhaarFront: getDocUrl(data.documents?.aadhar?.front),
                    aadhaarBack: getDocUrl(data.documents?.aadhar?.back),
                    pan: data.documents?.pan?.number || 'N/A',
                    panFront: getDocUrl(data.documents?.pan?.file),
                    panBack: null, // Schema doesn't support back
                },
                bank: {
                    accountNumber: data.documents?.bank?.accountNumber || 'N/A',
                    ifsc: data.documents?.bank?.ifscCode || 'N/A',
                    bankName: data.documents?.bank?.branchName || 'N/A', // Assuming branchName is bankName in UI
                    branchName: data.documents?.bank?.branchName || 'N/A',
                    chequeFront: getDocUrl(data.documents?.bank?.passbook),
                },
                reports: [],
                schedule: [],
                monthlyStats: [],
                attendanceStats: {
                    present: 0,
                    absent: 0,
                    totalDays: 0,
                    percentage: 0
                }
            });
        } catch (err) {
            console.error('Error fetching trainer details:', err);
            setError('Failed to load trainer details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchTrainerDetails();
        }
    }, [id]);

    const handleFileUpload = async (e, docType) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingDoc(docType);
        const formData = new FormData();
        formData.append('document', file);
        formData.append('documentType', docType);
        formData.append('targetTrainerId', id); // Pass trainer ID for Super Admin upload

        try {
            const response = await uploadDocument(formData);
            if (response.data && response.data.success) {
                alert('Document uploaded successfully!');
                fetchTrainerDetails(); // Refresh details
            } else {
                alert('Upload success, refreshing...');
                fetchTrainerDetails();
            }
        } catch (error) {
            console.error('Error uploading document:', error);
            let errorMsg = 'Network error occurred';
            if (error.response) {
                if (typeof error.response.data === 'object' && error.response.data.message) {
                    errorMsg = error.response.data.message;
                } else if (error.response.status === 413) {
                    errorMsg = 'File is too large (max 15MB).';
                }
            }
            alert('Failed to upload: ' + errorMsg);
        } finally {
            setUploadingDoc(null);
        }
    };

    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [newReport, setNewReport] = useState({ title: '', date: '', status: 'Pending', description: '', company: 'City Engineering College' });

    const [activitySearch, setActivitySearch] = useState('');
    const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(new Date());
    const [newActivity, setNewActivity] = useState({
        company: '',
        course: '',
        college: '',
        date: '',
        startTime: '',
        endTime: '',
        dayNumber: 1,
        subject: ''
    });
    const [associations, setAssociations] = useState({ companies: [], courses: [], colleges: [] });

    useEffect(() => {
        const fetchAssociations = async () => {
            try {
                const response = await scheduleService.getAssociations();
                if (response.data) {
                    setAssociations(response.data);
                }
            } catch (error) {
                console.error('Error fetching associations:', error);
            }
        };
        fetchAssociations();
    }, []);

    const fetchSchedule = async () => {
        try {
            const month = selectedMonth.getMonth() + 1;
            const year = selectedMonth.getFullYear();
            const response = await scheduleService.getTrainerSchedule(id, { month, year });

            if (response.data) {
                // Transform API data to component format
                // Group by date
                const grouped = {};
                response.data.forEach(item => {
                    const date = item.scheduledDate.split('T')[0];
                    if (!grouped[date]) {
                        grouped[date] = [];
                    }
                    grouped[date].push({
                        id: item.id,
                        name: item.subject || item.Course?.name || 'Activity',
                        time: `${item.startTime} - ${item.endTime}`,
                        college: item.College?.name || 'Unknown College',
                        trainer: item.Trainer?.name || trainer?.name || 'Unknown Trainer',
                        status: item.status === 'completed' ? 'Present' : 'Scheduled' // Map status
                    });
                });

                // Convert to array
                const scheduleArray = Object.keys(grouped).map(date => ({
                    date,
                    isCurrentMonth: new Date(date).getMonth() === selectedMonth.getMonth(),
                    events: grouped[date]
                }));

                setTrainer(prev => ({ ...prev, schedule: scheduleArray }));
            }
        } catch (error) {
            console.error('Error fetching schedule:', error);
        }
    };

    useEffect(() => {
        fetchSchedule();
    }, [id, selectedMonth]);

    const handleAddReport = (e) => {
        e.preventDefault();
        const report = {
            id: trainer.reports.length + 1,
            ...newReport
        };
        setTrainer(prev => ({
            ...prev,
            reports: [report, ...prev.reports]
        }));
        setIsReportModalOpen(false);
        setIsReportModalOpen(false);
        setNewReport({ title: '', date: '', status: 'Pending', description: '', company: 'City Engineering College' });
    };

    const handleAddActivity = async (e) => {
        e.preventDefault();
        try {
            const userStr = localStorage.getItem('user');
            const user = userStr ? JSON.parse(userStr) : null;

            const scheduleData = {
                trainerId: id, // From useParams
                companyId: newActivity.company,
                courseId: newActivity.course,
                collegeId: newActivity.college,
                dayNumber: parseInt(newActivity.dayNumber),
                scheduledDate: newActivity.date,
                startTime: newActivity.startTime,
                endTime: newActivity.endTime,
                subject: newActivity.subject,
                createdBy: user?.id
            };

            await scheduleService.createSchedule(scheduleData);
            alert('Activity added successfully!');
            setIsActivityModalOpen(false);
            setNewActivity({
                company: '',
                course: '',
                college: '',
                date: '',
                startTime: '',
                endTime: '',
                dayNumber: 1,
                subject: ''
            });
            fetchSchedule();
        } catch (error) {
            console.error('Error adding activity:', error);
            alert('Failed to add activity');
        }
    };

    const categories = {
        'Profile Info': (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Trainer Information</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">Personal details and application.</p>
                </div>
                <div className="border-t border-gray-200">
                    <dl>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Full name</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{trainer.name}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Email address</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{trainer.email}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Phone number</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{trainer.phone}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Address</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{trainer.address}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Assigned College</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{trainer.college}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Status</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${trainer.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {trainer.status}
                                </span>
                            </dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Resume</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                {trainer.resume ? (
                                    <div className="flex items-center space-x-4">
                                        <a
                                            href={trainer.resume}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        >
                                            View Resume
                                        </a>
                                        <label className="cursor-pointer text-sm text-indigo-600 hover:text-indigo-900">
                                            <span>{uploadingDoc === 'resume' ? 'Updating...' : 'Update'}</span>
                                            <input
                                                type="file"
                                                className="hidden"
                                                accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                                onChange={(e) => handleFileUpload(e, 'resume')}
                                                disabled={uploadingDoc === 'resume'}
                                            />
                                        </label>
                                    </div>
                                ) : (
                                    <label className="cursor-pointer text-sm text-indigo-600 hover:text-indigo-900">
                                        <span>{uploadingDoc === 'resume' ? 'Uploading...' : 'Upload Resume'}</span>
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                            onChange={(e) => handleFileUpload(e, 'resume')}
                                            disabled={uploadingDoc === 'resume'}
                                        />
                                    </label>
                                )}
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
        ),
        'KYC Details': (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">KYC Documents</h3>

                <div className="mb-8">
                    <h4 className="font-medium text-gray-900 mb-2 border-b pb-2">Aadhaar Card</h4>
                    <p className="text-sm text-gray-500 mb-4">Number: {trainer.kyc.aadhaar}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Front Side</p>
                            {trainer.kyc.aadhaarFront ? (
                                <img src={trainer.kyc.aadhaarFront} alt="Aadhaar Front" className="w-full h-48 object-cover rounded-md bg-gray-100 border" />
                            ) : (
                                <div className="w-full h-48 bg-gray-100 border border-dashed rounded-md flex items-center justify-center text-gray-400">No Image</div>
                            )}
                            <label className="mt-2 inline-block cursor-pointer text-sm text-indigo-600 hover:text-indigo-900">
                                <span>{uploadingDoc === 'aadhar_front' ? 'Uploading...' : 'Upload New'}</span>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/*,application/pdf"
                                    onChange={(e) => handleFileUpload(e, 'aadhar_front')}
                                    disabled={uploadingDoc === 'aadhar_front'}
                                />
                            </label>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Back Side</p>
                            {trainer.kyc.aadhaarBack ? (
                                <img src={trainer.kyc.aadhaarBack} alt="Aadhaar Back" className="w-full h-48 object-cover rounded-md bg-gray-100 border" />
                            ) : (
                                <div className="w-full h-48 bg-gray-100 border border-dashed rounded-md flex items-center justify-center text-gray-400">No Image</div>
                            )}
                            <label className="mt-2 inline-block cursor-pointer text-sm text-indigo-600 hover:text-indigo-900">
                                <span>{uploadingDoc === 'aadhar_back' ? 'Uploading...' : 'Upload New'}</span>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/*,application/pdf"
                                    onChange={(e) => handleFileUpload(e, 'aadhar_back')}
                                    disabled={uploadingDoc === 'aadhar_back'}
                                />
                            </label>
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="font-medium text-gray-900 mb-2 border-b pb-2">PAN Card</h4>
                    <p className="text-sm text-gray-500 mb-4">Number: {trainer.kyc.pan}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Card Image</p>
                            {trainer.kyc.panFront ? (
                                <img src={trainer.kyc.panFront} alt="PAN Card" className="w-full h-48 object-cover rounded-md bg-gray-100 border" />
                            ) : (
                                <div className="w-full h-48 bg-gray-100 border border-dashed rounded-md flex items-center justify-center text-gray-400">No Image</div>
                            )}
                            <label className="mt-2 inline-block cursor-pointer text-sm text-indigo-600 hover:text-indigo-900">
                                <span>{uploadingDoc === 'pan_front' ? 'Uploading...' : 'Upload New'}</span>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/*,application/pdf"
                                    onChange={(e) => handleFileUpload(e, 'pan_front')}
                                    disabled={uploadingDoc === 'pan_front'}
                                />
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        ),
        'Bank Details': (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Bank Account Information</h3>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                    <div className="sm:col-span-1">
                        <dt className="text-sm font-medium text-gray-500">Account Number</dt>
                        <dd className="mt-1 text-sm text-gray-900">{trainer.bank.accountNumber}</dd>
                    </div>
                    <div className="sm:col-span-1">
                        <dt className="text-sm font-medium text-gray-500">IFSC Code</dt>
                        <dd className="mt-1 text-sm text-gray-900">{trainer.bank.ifsc}</dd>
                    </div>
                    <div className="sm:col-span-1">
                        <dt className="text-sm font-medium text-gray-500">Bank Name</dt>
                        <dd className="mt-1 text-sm text-gray-900">{trainer.bank.bankName}</dd>
                    </div>
                    <div className="sm:col-span-1">
                        <dt className="text-sm font-medium text-gray-500">Branch Name</dt>
                        <dd className="mt-1 text-sm text-gray-900">{trainer.bank.branchName}</dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="text-sm font-medium text-gray-500 mb-2">Cancelled Cheque / Passbook</dt>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Document Image</p>
                                {trainer.bank.chequeFront ? (
                                    <img src={trainer.bank.chequeFront} alt="Cheque" className="w-full h-48 object-cover rounded-md bg-gray-100 border" />
                                ) : (
                                    <div className="w-full h-48 bg-gray-100 border border-dashed rounded-md flex items-center justify-center text-gray-400">No Image</div>
                                )}
                                <label className="mt-2 inline-block cursor-pointer text-sm text-indigo-600 hover:text-indigo-900">
                                    <span>{uploadingDoc === 'bank_passbook' ? 'Uploading...' : 'Upload New'}</span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*,application/pdf"
                                        onChange={(e) => handleFileUpload(e, 'bank_passbook')}
                                        disabled={uploadingDoc === 'bank_passbook'}
                                    />
                                </label>
                            </div>
                        </div>
                    </div>
                </dl>
            </div>
        ),
        'Reports': (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Trainer Reports</h3>
                    <button
                        onClick={() => setIsReportModalOpen(true)}
                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        <PlusIcon className="-ml-0.5 mr-2 h-4 w-4" aria-hidden="true" />
                        Add Report
                    </button>
                </div>
                <ul role="list" className="divide-y divide-gray-200">
                    {trainer.reports.map((report) => (
                        <li key={report.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-indigo-600 truncate">{report.title}</p>
                                <div className="ml-2 flex-shrink-0 flex">
                                    <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${report.status === 'Approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {report.status}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-2 sm:flex sm:justify-between">
                                <div className="sm:flex">
                                    <p className="flex items-center text-sm text-gray-500">
                                        Submitted on {report.date}
                                    </p>
                                    <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                                        {report.company}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        ),
        'Activity': (
            <div className="bg-white shadow ring-1 ring-black ring-opacity-5 md:rounded-lg p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-200 pb-4 gap-4">
                    <div className="flex items-center">
                        <h2 className="text-lg font-semibold text-gray-900 mr-4">
                            {selectedMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </h2>
                        <div className="flex items-center">
                            <button
                                type="button"
                                onClick={() => setSelectedMonth(new Date(selectedMonth.setMonth(selectedMonth.getMonth() - 1)))}
                                className="-m-1.5 flex flex-none items-center justify-center p-1.5 text-gray-400 hover:text-gray-500"
                            >
                                <span className="sr-only">Previous month</span>
                                <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setSelectedMonth(new Date(selectedMonth.setMonth(selectedMonth.getMonth() + 1)))}
                                className="-m-1.5 flex flex-none items-center justify-center p-1.5 text-gray-400 hover:text-gray-500 ml-4"
                            >
                                <span className="sr-only">Next month</span>
                                <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative rounded-md shadow-sm">
                            <input
                                type="text"
                                name="activity-search"
                                id="activity-search"
                                className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                                placeholder="Search Trainer Name"
                                value={activitySearch}
                                onChange={(e) => setActivitySearch(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => setIsActivityModalOpen(true)}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            <PlusIcon className="-ml-0.5 mr-2 h-4 w-4" aria-hidden="true" />
                            Add Activity
                        </button>
                    </div>
                </div>

                <div className="flex space-x-4 mt-4 text-xs justify-end">
                    <div className="flex items-center"><span className="w-3 h-3 bg-green-100 border border-green-600 rounded-full mr-1"></span> Present</div>
                    <div className="flex items-center"><span className="w-3 h-3 bg-red-100 border border-red-600 rounded-full mr-1"></span> Absent</div>
                </div>

                <div className="mt-4 grid grid-cols-7 gap-px bg-gray-200 border border-gray-200 text-center text-xs font-semibold leading-6 text-gray-700 lg:flex-none">
                    <div className="bg-white py-2">M</div>
                    <div className="bg-white py-2">T</div>
                    <div className="bg-white py-2">W</div>
                    <div className="bg-white py-2">T</div>
                    <div className="bg-white py-2">F</div>
                    <div className="bg-white py-2">S</div>
                    <div className="bg-white py-2">S</div>
                </div>
                <div className="flex bg-gray-200 text-xs leading-6 text-gray-700 lg:flex-auto">
                    <div className="hidden w-full lg:grid lg:grid-cols-7 lg:gap-px">
                        {trainer.schedule.map((day) => {
                            // Filter events based on search
                            const filteredEvents = day.events ? day.events.filter(event =>
                                event.trainer.toLowerCase().includes(activitySearch.toLowerCase())
                            ) : [];

                            return (
                                <div key={day.date} className={`relative min-h-[100px] bg-white px-3 py-2 ${!day.isCurrentMonth ? 'bg-gray-50 text-gray-500' : ''}`}>
                                    <time dateTime={day.date}>{day.date.split('-')[2]}</time>
                                    {filteredEvents.length > 0 && (
                                        <ol className="mt-2">
                                            {filteredEvents.map((event) => (
                                                <li key={event.id} className="mb-1">
                                                    <a href="#" className={`group flex flex-col border-l-2 p-1 text-xs hover:bg-opacity-75 ${event.status === 'Present' ? 'border-green-600 bg-green-50' : event.status === 'Absent' ? 'border-red-600 bg-red-50' : 'border-indigo-600 bg-indigo-50'}`}>
                                                        <p className={`font-semibold truncate ${event.status === 'Present' ? 'text-green-700' : event.status === 'Absent' ? 'text-red-700' : 'text-indigo-700'}`}>{event.name}</p>
                                                        <p className="text-gray-600 truncate">{event.college}</p>
                                                        <p className="text-gray-500 truncate font-medium">{event.trainer}</p>
                                                    </a>
                                                </li>
                                            ))}
                                        </ol>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        ),
    };

    if (loading) {
        return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
    }

    if (error) {
        return <div className="flex justify-center items-center min-h-screen text-red-600">{error}</div>;
    }

    if (!trainer) {
        return <div className="flex justify-center items-center min-h-screen">Trainer not found</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-8">
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <UserCircleIcon className="h-12 w-12 text-gray-400" aria-hidden="true" />
                            <div className="ml-4">
                                <h1 className="text-2xl font-bold text-gray-900">{trainer.name}</h1>
                                <p className="text-sm text-gray-500">{trainer.college} • {trainer.status}</p>
                            </div>
                        </div>
                        <div className="flex space-x-3">
                            <button className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                Edit Profile
                            </button>
                            <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                Download Report
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="py-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Tab.Group>
                        <Tab.List className="flex space-x-1 rounded-xl bg-blue-900/20 p-1">
                            {Object.keys(categories).map((category) => (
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
                        <Tab.Panels className="mt-6">
                            {Object.keys(categories).map((category) => (
                                <Tab.Panel
                                    key={category}
                                    className={classNames(
                                        'rounded-xl bg-white p-3',
                                        'ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2'
                                    )}
                                >
                                    {categories[category]}
                                </Tab.Panel>
                            ))}
                        </Tab.Panels>
                    </Tab.Group>
                </div>
            </main>

            {/* Add Report Modal */}
            <Transition.Root show={isReportModalOpen} as={Fragment}>
                <Dialog as="div" className="relative z-10" onClose={setIsReportModalOpen}>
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
                                    <div className="absolute right-0 top-0 hidden pr-4 pt-4 sm:block">
                                        <button
                                            type="button"
                                            className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                            onClick={() => setIsReportModalOpen(false)}
                                        >
                                            <span className="sr-only">Close</span>
                                            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                                        </button>
                                    </div>
                                    <div className="sm:flex sm:items-start">
                                        <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 sm:mx-0 sm:h-10 sm:w-10">
                                            <DocumentChartBarIcon className="h-6 w-6 text-indigo-600" aria-hidden="true" />
                                        </div>
                                        <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                                            <Dialog.Title as="h3" className="text-base font-semibold leading-6 text-gray-900">
                                                Add New Report
                                            </Dialog.Title>
                                            <div className="mt-2">
                                                <form onSubmit={handleAddReport} className="space-y-4">
                                                    <div>
                                                        <label htmlFor="title" className="block text-sm font-medium text-gray-700">Report Title</label>
                                                        <input
                                                            type="text"
                                                            name="title"
                                                            id="title"
                                                            required
                                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                            value={newReport.title}
                                                            onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label htmlFor="date" className="block text-sm font-medium text-gray-700">Date</label>
                                                        <input
                                                            type="date"
                                                            name="date"
                                                            id="date"
                                                            required
                                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                            value={newReport.date}
                                                            onChange={(e) => setNewReport({ ...newReport, date: e.target.value })}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label htmlFor="company" className="block text-sm font-medium text-gray-700">Company / College</label>
                                                        <input
                                                            type="text"
                                                            name="company"
                                                            id="company"
                                                            required
                                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                            value={newReport.company}
                                                            onChange={(e) => setNewReport({ ...newReport, company: e.target.value })}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                                                        <textarea
                                                            name="description"
                                                            id="description"
                                                            rows={3}
                                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                            value={newReport.description}
                                                            onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                                                        <button
                                                            type="submit"
                                                            className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 sm:ml-3 sm:w-auto"
                                                        >
                                                            Add Report
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                                                            onClick={() => setIsReportModalOpen(false)}
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </Dialog>
            </Transition.Root>

            {/* Add Activity Modal */}
            <Transition.Root show={isActivityModalOpen} as={Fragment}>
                <Dialog as="div" className="relative z-10" onClose={setIsActivityModalOpen}>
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
                                    <div className="absolute right-0 top-0 hidden pr-4 pt-4 sm:block">
                                        <button
                                            type="button"
                                            className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                            onClick={() => setIsActivityModalOpen(false)}
                                        >
                                            <span className="sr-only">Close</span>
                                            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                                        </button>
                                    </div>
                                    <div className="sm:flex sm:items-start">
                                        <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 sm:mx-0 sm:h-10 sm:w-10">
                                            <CreditCardIcon className="h-6 w-6 text-indigo-600" aria-hidden="true" />
                                        </div>
                                        <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                                            <Dialog.Title as="h3" className="text-base font-semibold leading-6 text-gray-900">
                                                Add New Activity
                                            </Dialog.Title>
                                            <div className="mt-2">
                                                <form onSubmit={handleAddActivity} className="space-y-4">
                                                    <div>
                                                        <label htmlFor="activity-subject" className="block text-sm font-medium text-gray-700">Subject / Activity Name</label>
                                                        <input
                                                            type="text"
                                                            name="activity-subject"
                                                            id="activity-subject"
                                                            required
                                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                            value={newActivity.subject}
                                                            onChange={(e) => setNewActivity({ ...newActivity, subject: e.target.value })}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label htmlFor="activity-company" className="block text-sm font-medium text-gray-700">Company</label>
                                                        <select
                                                            id="activity-company"
                                                            name="activity-company"
                                                            required
                                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                            value={newActivity.company}
                                                            onChange={(e) => setNewActivity({ ...newActivity, company: e.target.value })}
                                                        >
                                                            <option value="">Select Company</option>
                                                            {associations.companies.map((c, i) => (
                                                                <option key={`${c.id}-${i}`} value={c.id}>{c.name}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label htmlFor="activity-course" className="block text-sm font-medium text-gray-700">Course</label>
                                                        <select
                                                            id="activity-course"
                                                            name="activity-course"
                                                            required
                                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                            value={newActivity.course}
                                                            onChange={(e) => setNewActivity({ ...newActivity, course: e.target.value })}
                                                        >
                                                            <option value="">Select Course</option>
                                                            {associations.courses
                                                                .filter(c => !newActivity.company || c.companyId === newActivity.company)
                                                                .map((c, i) => (
                                                                    <option key={`${c.id}-${i}`} value={c.id}>{c.name}</option>
                                                                ))}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label htmlFor="activity-college" className="block text-sm font-medium text-gray-700">College</label>
                                                        <select
                                                            id="activity-college"
                                                            name="activity-college"
                                                            required
                                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                            value={newActivity.college}
                                                            onChange={(e) => setNewActivity({ ...newActivity, college: e.target.value })}
                                                        >
                                                            <option value="">Select College</option>
                                                            {associations.colleges.map((c, i) => (
                                                                <option key={`${c.id}-${i}`} value={c.id}>{c.name}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <label htmlFor="activity-date" className="block text-sm font-medium text-gray-700">Date</label>
                                                            <input
                                                                type="date"
                                                                name="activity-date"
                                                                id="activity-date"
                                                                required
                                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                                value={newActivity.date}
                                                                onChange={(e) => setNewActivity({ ...newActivity, date: e.target.value })}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label htmlFor="activity-day" className="block text-sm font-medium text-gray-700">Day Number</label>
                                                            <input
                                                                type="number"
                                                                name="activity-day"
                                                                id="activity-day"
                                                                min="1"
                                                                max="12"
                                                                required
                                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                                value={newActivity.dayNumber}
                                                                onChange={(e) => setNewActivity({ ...newActivity, dayNumber: e.target.value })}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <label htmlFor="activity-start-time" className="block text-sm font-medium text-gray-700">Start Time</label>
                                                            <input
                                                                type="time"
                                                                name="activity-start-time"
                                                                id="activity-start-time"
                                                                required
                                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                                value={newActivity.startTime}
                                                                onChange={(e) => setNewActivity({ ...newActivity, startTime: e.target.value })}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label htmlFor="activity-end-time" className="block text-sm font-medium text-gray-700">End Time</label>
                                                            <input
                                                                type="time"
                                                                name="activity-end-time"
                                                                id="activity-end-time"
                                                                required
                                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                                value={newActivity.endTime}
                                                                onChange={(e) => setNewActivity({ ...newActivity, endTime: e.target.value })}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                                                        <button
                                                            type="submit"
                                                            className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 sm:ml-3 sm:w-auto"
                                                        >
                                                            Add Activity
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                                                            onClick={() => setIsActivityModalOpen(false)}
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </Dialog>
            </Transition.Root>
        </div>
    );
};

export default TrainerProfile;
