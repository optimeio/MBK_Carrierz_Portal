import { useState } from 'react';
import { ArrowDownTrayIcon, CalendarIcon, CurrencyRupeeIcon } from '@heroicons/react/24/outline';

const TrainerPaySlips = () => {
    const [selectedMonth, setSelectedMonth] = useState('');

    // Mock data - will be replaced with API calls
    const paySlips = [];

    const filteredPaySlips = selectedMonth
        ? paySlips.filter(slip => slip.month === selectedMonth)
        : paySlips;

    const handleDownloadPaySlip = (paySlip) => {
        // TODO: Implement actual PDF download
        console.log('Downloading pay slip for:', paySlip.month);
        alert(`Downloading pay slip for ${paySlip.month}`);
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Pay Slips</h1>
                <p className="mt-1 text-sm text-gray-500">View and download your monthly salary slips</p>
            </div>

            {/* Filter */}
            <div className="mb-6 flex items-center gap-4">
                <label className="text-sm font-medium text-gray-700">Filter by Month:</label>
                <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                >
                    <option value="">All Months</option>
                    {paySlips.map(slip => (
                        <option key={slip.id} value={slip.month}>{slip.month}</option>
                    ))}
                </select>
            </div>

            {/* Pay Slips List */}
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {filteredPaySlips.map((slip) => (
                        <li key={slip.id}>
                            <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <p className="text-lg font-medium text-indigo-600 truncate">
                                                {slip.month}
                                            </p>
                                            <div className="ml-2 flex-shrink-0 flex">
                                                <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${slip.status === 'Paid'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {slip.status}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-2 grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="flex items-center text-sm text-gray-500">
                                                    <CalendarIcon className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                                                    {slip.period}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">
                                                    Working Days: <span className="font-medium text-gray-900">{slip.workingDays}/{slip.totalDays}</span>
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                                            <div>
                                                <p className="text-gray-500">Basic Salary</p>
                                                <p className="font-medium text-gray-900">₹{slip.basicSalary.toLocaleString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Allowances</p>
                                                <p className="font-medium text-green-600">+₹{slip.allowances.toLocaleString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Deductions</p>
                                                <p className="font-medium text-red-600">-₹{slip.deductions.toLocaleString()}</p>
                                            </div>
                                        </div>

                                        <div className="mt-3 pt-3 border-t border-gray-200">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm text-gray-500">Net Salary</p>
                                                    <p className="text-xl font-bold text-gray-900">₹{slip.netSalary.toLocaleString()}</p>
                                                </div>
                                                {slip.status === 'Paid' && (
                                                    <p className="text-xs text-gray-500">
                                                        Paid on: {new Date(slip.paidOn).toLocaleDateString('en-IN')}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="ml-6">
                                        <button
                                            onClick={() => handleDownloadPaySlip(slip)}
                                            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        >
                                            <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                                            Download PDF
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            {filteredPaySlips.length === 0 && (
                <div className="text-center py-12 bg-white rounded-lg shadow">
                    <CurrencyRupeeIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No pay slips found</h3>
                    <p className="mt-1 text-sm text-gray-500">Pay slips will appear here once processed.</p>
                </div>
            )}
        </div>
    );
};

export default TrainerPaySlips;
