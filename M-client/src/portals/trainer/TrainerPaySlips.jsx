"use client";

import { useState } from 'react';
import { ArrowDownTrayIcon, CalendarIcon, CurrencyRupeeIcon } from '@heroicons/react/24/outline';
import MobileTrainerLayout from '@/app/layouts/MobileTrainerLayout';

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
        <MobileTrainerLayout>
            <div className="mb-6">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Pay Slips</h1>
                <p className="text-sm text-gray-500 mt-1">View and download your monthly salary slips</p>
            </div>

            {/* Filter */}
            <div className="mb-6">
                <label htmlFor="pay-slips-month" className="sr-only">
                    Filter by month
                </label>
                <select
                    id="pay-slips-month"
                    name="paySlipsMonth"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-3 px-3 text-base"
                >
                    <option value="">All Months</option>
                    {paySlips.map(slip => (
                        <option key={slip.id} value={slip.month}>{slip.month}</option>
                    ))}
                </select>
            </div>

            {/* Pay Slips List */}
            <div className="space-y-4">
                {filteredPaySlips.length > 0 ? (
                    filteredPaySlips.map((slip) => (
                        <div key={slip.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-4 sm:p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-bold text-gray-900">{slip.month}</h3>
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${slip.status === 'Paid'
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {slip.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                                    <div>
                                        <p className="text-gray-500 text-xs">Period</p>
                                        <div className="flex items-center font-medium mt-0.5">
                                            <CalendarIcon className="h-3.5 w-3.5 mr-1 text-gray-400" />
                                            {slip.period}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-xs">Attendance</p>
                                        <p className="font-medium mt-0.5">{slip.workingDays}/{slip.totalDays} Days</p>
                                    </div>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-3 grid grid-cols-3 gap-2 text-center text-sm mb-4">
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Basic</p>
                                        <p className="font-semibold text-gray-900">₹{slip.basicSalary.toLocaleString()}</p>
                                    </div>
                                    <div className="border-l border-gray-200">
                                        <p className="text-xs text-gray-500 mb-1">Extras</p>
                                        <p className="font-semibold text-green-600">+₹{slip.allowances.toLocaleString()}</p>
                                    </div>
                                    <div className="border-l border-gray-200">
                                        <p className="text-xs text-gray-500 mb-1">Deductions</p>
                                        <p className="font-semibold text-red-600">-₹{slip.deductions.toLocaleString()}</p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                    <div>
                                        <p className="text-xs text-gray-500">Net Salary</p>
                                        <p className="text-xl font-bold text-indigo-700">₹{slip.netSalary.toLocaleString()}</p>
                                    </div>
                                    <button
                                        onClick={() => handleDownloadPaySlip(slip)}
                                        className="flex items-center justify-center p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                                        title="Download PDF"
                                    >
                                        <ArrowDownTrayIcon className="h-5 w-5" />
                                    </button>
                                </div>
                                {slip.status === 'Paid' && (
                                    <p className="text-xs text-gray-400 mt-2 text-right">
                                        Paid on {new Date(slip.paidOn).toLocaleDateString('en-IN')}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                        <CurrencyRupeeIcon className="mx-auto h-12 w-12 text-gray-300" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No pay slips found</h3>
                        <p className="mt-1 text-sm text-gray-500">Slips will appear here once generated.</p>
                    </div>
                )}
            </div>
        </MobileTrainerLayout>
    );
};

export default TrainerPaySlips;
