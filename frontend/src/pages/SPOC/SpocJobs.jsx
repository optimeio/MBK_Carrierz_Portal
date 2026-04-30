import { useState } from 'react';
import { BriefcaseIcon, MapPinIcon, CalendarIcon } from '@heroicons/react/24/outline';

const CompanyJobs = () => {
    const [jobs] = useState([
        { id: 1, title: 'Senior Java Developer', location: 'Bangalore', type: 'Full-time', postedDate: '2023-11-15', applicants: 12, status: 'Active' },
        { id: 2, title: 'Frontend Intern', location: 'Remote', type: 'Internship', postedDate: '2023-11-18', applicants: 45, status: 'Active' },
        { id: 3, title: 'Python Trainer', location: 'Mysore', type: 'Contract', postedDate: '2023-11-10', applicants: 5, status: 'Closed' },
    ]);

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">Job Placements</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Manage job openings and view applicants.
                    </p>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                    >
                        Post New Job
                    </button>
                </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
                {jobs.map((job) => (
                    <div key={job.id} className="relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <div className="rounded-md bg-indigo-50 p-2">
                                    <BriefcaseIcon className="h-6 w-6 text-indigo-600" aria-hidden="true" />
                                </div>
                                <h3 className="ml-3 text-base font-semibold leading-6 text-gray-900">{job.title}</h3>
                            </div>
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${job.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                {job.status}
                            </span>
                        </div>
                        <div className="mt-4 flex-1">
                            <div className="flex items-center text-sm text-gray-500 mb-2">
                                <MapPinIcon className="mr-1.5 h-5 w-5 flex-shrink-0 text-gray-400" aria-hidden="true" />
                                {job.location}
                            </div>
                            <div className="flex items-center text-sm text-gray-500 mb-4">
                                <CalendarIcon className="mr-1.5 h-5 w-5 flex-shrink-0 text-gray-400" aria-hidden="true" />
                                Posted on {job.postedDate}
                            </div>
                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                                <span className="text-sm font-medium text-gray-900">{job.applicants} Applicants</span>
                                <button className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                    View Applicants
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CompanyJobs;
