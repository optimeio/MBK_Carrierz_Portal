import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeftIcon, DocumentTextIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { getTrainer } from '../../services/trainerService';

const SpocTrainerReports = () => {
    const { id } = useParams();
    const [trainer, setTrainer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Mock reports data
    const [reports, setReports] = useState([
        { id: 1, title: 'Monthly Performance Report - Oct 2023', date: '2023-11-01', type: 'Performance', size: '1.2 MB', status: 'Submitted' },
        { id: 2, title: 'Attendance Summary - Oct 2023', date: '2023-11-02', type: 'Attendance', size: '850 KB', status: 'Approved' },
        { id: 3, title: 'Training Completion Certificate', date: '2023-10-15', type: 'Certificate', size: '2.5 MB', status: 'Verified' },
        { id: 4, title: 'Incident Report - Lab Equipment', date: '2023-09-20', type: 'Incident', size: '500 KB', status: 'Resolved' },
    ]);

    useEffect(() => {
        const fetchTrainerDetails = async () => {
            try {
                setLoading(true);
                // In a real app, we would also fetch reports here
                const response = await getTrainer(id);
                setTrainer(response.data || response);
            } catch (err) {
                console.error('Error fetching trainer details:', err);
                setError('Failed to load trainer details');
            } finally {
                setLoading(false);
            }
        };

        fetchTrainerDetails();
    }, [id]);

    const handleDownload = (report) => {
        // Placeholder for download logic
        alert(`Downloading ${report.title}...`);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 bg-red-50 text-red-800 rounded-md m-4">
                <p>{error}</p>
                <Link to="/spoc/trainers" className="text-red-600 hover:text-red-800 mt-2 inline-block">
                    &larr; Back to Trainers
                </Link>
            </div>
        );
    }

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <div className="flex items-center mb-4">
                        <Link to="/spoc/trainers" className="mr-4 text-gray-500 hover:text-gray-700">
                            <ArrowLeftIcon className="h-5 w-5" />
                        </Link>
                        <h1 className="text-xl font-semibold text-gray-900">Trainer Reports</h1>
                    </div>
                    <p className="mt-2 text-sm text-gray-700">
                        Documents and reports for <span className="font-semibold text-gray-900">{trainer?.name}</span> ({trainer?.email}).
                    </p>
                </div>
            </div>

            <div className="mt-8 flex flex-col">
                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                            Report Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Type
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Date
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Size
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Status
                                        </th>
                                        <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                            <span className="sr-only">Actions</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {reports.map((report) => (
                                        <tr key={report.id}>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                <div className="flex items-center">
                                                    <DocumentTextIcon className="h-5 w-5 text-gray-400 mr-2" />
                                                    {report.title}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                {report.type}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                {report.date}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                {report.size}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 
                                                    ${report.status === 'Approved' || report.status === 'Verified' || report.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                                                        report.status === 'Submitted' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                                                    {report.status}
                                                </span>
                                            </td>
                                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                <button
                                                    onClick={() => handleDownload(report)}
                                                    className="text-indigo-600 hover:text-indigo-900 flex items-center justify-end w-full"
                                                >
                                                    <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
                                                    Download
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SpocTrainerReports;
