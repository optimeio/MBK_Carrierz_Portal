"use client";

import React from 'react';
import Link from 'next/link';

import {
    CurrencyRupeeIcon,
    BanknotesIcon,
    ChartBarIcon,
    DocumentCheckIcon,
    BuildingLibraryIcon
} from '@heroicons/react/24/outline';

const AccouNDAntDashboard = () => {
    const stats = [
        { name: 'Salary Reports', stat: '12', icon: CurrencyRupeeIcon, color: 'bg-yellow-500', link: '/accouNDAnt/salary' },
        { name: 'Bank Details', stat: 'View', icon: BuildingLibraryIcon, color: 'bg-indigo-500', link: '/accouNDAnt/bank-details' },
        { name: 'Payment Status', stat: '₹ 4,50,000', icon: BanknotesIcon, color: 'bg-green-500', link: '/accouNDAnt/payments' },
        { name: 'Monthly Reports', stat: 'View', icon: ChartBarIcon, color: 'bg-blue-500', link: '/accouNDAnt/financial-reports' },
    ];

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-2xl font-semibold text-gray-900">AccouNDAnt Dashboard</h1>
            <p className="mt-2 text-sm text-gray-700">Overview of financial activities and pending tasks.</p>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((item) => (
                    <Link key={item.name} href={item.link} className="relative overflow-hidden rounded-lg bg-white px-4 pt-5 pb-12 shadow sm:px-6 sm:pt-6 hover:shadow-md transition-shadow focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                        <dt>
                            <div className={`absolute rounded-md p-3 ${item.color}`}>
                                <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
                            </div>
                            <p className="ml-16 truncate text-sm font-medium text-gray-500">{item.name}</p>
                        </dt>
                        <dd className="ml-16 flex items-baseline pb-1 sm:pb-7">
                            <p className="text-2xl font-semibold text-gray-900">{item.stat}</p>
                        </dd>
                    </Link>
                ))}
            </div>

            <div className="mt-8">
                <h2 className="text-lg font-medium text-gray-900">Quick Actions</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Link href="/accouNDAnt/salary" className="block p-6 bg-white shadow rounded-lg hover:bg-gray-50 border border-transparent hover:border-blue-200 transition-all">
                        <h3 className="text-base font-semibold text-gray-900">Process Salary Reports</h3>
                        <p className="mt-1 text-sm text-gray-500">Calculate and approve monthly trainer salaries.</p>
                    </Link>
                    <Link href="/accouNDAnt/payments" className="block p-6 bg-white shadow rounded-lg hover:bg-gray-50 border border-transparent hover:border-blue-200 transition-all">
                        <h3 className="text-base font-semibold text-gray-900">Payment Status</h3>
                        <p className="mt-1 text-sm text-gray-500">View payment history and update payment statuses.</p>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AccouNDAntDashboard;
