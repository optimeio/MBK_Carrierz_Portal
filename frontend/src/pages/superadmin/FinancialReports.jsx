import { useState, useEffect } from 'react';
import { ArrowDownIcon, ArrowUpIcon, BanknotesIcon } from '@heroicons/react/20/solid';
import { getFinancialRecords } from '../../services/financialService';

function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

const FinancialReports = () => {
    const [stats, setStats] = useState([
        { name: 'Total Trainer Payouts', stat: '₹0', previousStat: '₹0', change: '0%', changeType: 'increase' },
        { name: 'Pending Salaries', stat: '₹0', previousStat: '₹0', change: '0%', changeType: 'increase' },
        { name: 'Avg. Trainer Salary', stat: '₹0', previousStat: '₹0', change: '0%', changeType: 'increase' },
    ]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getFinancialRecords();
            const data = response.data || response;

            // Transform data for UI
            const formattedTransactions = data.map(record => ({
                id: record.id,
                recipient: record.trainer?.User?.name || 'Unknown Trainer',
                type: record.type,
                amount: `₹${record.amount}`,
                date: record.date,
                status: record.status
            }));
            setTransactions(formattedTransactions);

            // Calculate mock stats for now (since we don't have a stats endpoint yet)
            const totalPayouts = data.filter(r => r.status === 'Success').reduce((acc, curr) => acc + parseFloat(curr.amount), 0);
            const pending = data.filter(r => r.status === 'Pending').reduce((acc, curr) => acc + parseFloat(curr.amount), 0);

            setStats([
                { name: 'Total Trainer Payouts', stat: `₹${totalPayouts.toLocaleString()}`, previousStat: '₹35,000', change: '12%', changeType: 'increase' },
                { name: 'Pending Salaries', stat: `₹${pending.toLocaleString()}`, previousStat: '₹28,000', change: '5%', changeType: 'decrease' },
                { name: 'Avg. Trainer Salary', stat: '₹15,466', previousStat: '₹14,000', change: '10.4%', changeType: 'increase' },
            ]);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching financial data:', err);
            setError(err.response?.data?.message || 'Failed to load financial data');
            setLoading(false);
        }
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8 bg-gray-50 min-h-screen">
            {/* Success Message */}
            {successMessage && (
                <div className="mb-4 p-4 bg-green-50 text-green-800 rounded-md">
                    <p className="text-sm">{successMessage}</p>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="mb-4 p-4 bg-red-50 text-red-800 rounded-md">
                    <p className="text-sm">{error}</p>
                </div>
            )}

            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-bold text-gray-900">Trainer Financial Reports</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Overview of trainer payouts, salaries, and reimbursements.
                    </p>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                        Download Report
                    </button>
                </div>
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="mt-8 text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <p className="mt-2 text-sm text-gray-500">Loading financial data...</p>
                </div>
            ) : (
                <>
                    <dl className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                        {stats.map((item) => (
                            <div key={item.name} className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                                <dt className="truncate text-sm font-medium text-gray-500">{item.name}</dt>
                                <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{item.stat}</dd>
                                <dd className="mt-2 flex items-center text-sm text-gray-500">
                                    <span className="sr-only"> {item.changeType === 'increase' ? 'Increased' : 'Decreased'} by </span>
                                    {item.changeType === 'increase' ? (
                                        <ArrowUpIcon className="h-5 w-5 flex-shrink-0 text-green-500" aria-hidden="true" />
                                    ) : (
                                        <ArrowDownIcon className="h-5 w-5 flex-shrink-0 text-red-500" aria-hidden="true" />
                                    )}
                                    <span className={classNames(
                                        item.changeType === 'increase' ? 'text-green-600' : 'text-red-600',
                                        'ml-2 font-medium'
                                    )}>
                                        {item.change}
                                    </span>
                                    <span className="ml-2">from last month</span>
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
                        {/* Monthly Trainer Payout Trend Chart */}
                        <div className="bg-white p-6 shadow sm:rounded-lg">
                            <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Monthly Trainer Payout Trend</h3>
                            <div className="relative h-64 w-full flex items-end justify-between space-x-2 px-2">
                                {/* Mock Bars */}
                                {[35, 45, 30, 60, 55, 70, 65, 80, 75, 60, 85, 90].map((height, idx) => (
                                    <div key={idx} className="w-full bg-indigo-50 rounded-t-md relative group">
                                        <div
                                            style={{ height: `${height}%` }}
                                            className="absolute bottom-0 w-full bg-indigo-500 rounded-t-md transition-all duration-500 group-hover:bg-indigo-600"
                                        ></div>
                                        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-500">
                                            {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][idx]}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Transactions */}
                        <div className="bg-white shadow sm:rounded-lg overflow-hidden">
                            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                                <h3 className="text-base font-semibold leading-6 text-gray-900">Recent Transactions</h3>
                            </div>
                            <ul role="list" className="divide-y divide-gray-200">
                                {transactions.map((transaction) => (
                                    <li key={transaction.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0">
                                                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                                                        <BanknotesIcon className="h-6 w-6 text-gray-500" aria-hidden="true" />
                                                    </div>
                                                </div>
                                                <div className="ml-4">
                                                    <p className="truncate text-sm font-medium text-indigo-600">{transaction.recipient}</p>
                                                    <p className="text-xs text-gray-500">{transaction.type}</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <p className="text-sm font-medium text-gray-900">{transaction.amount}</p>
                                                <p className="text-xs text-gray-500">{transaction.date}</p>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <div className="bg-gray-50 px-4 py-4 sm:px-6">
                                <a href="#" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                    View all transactions
                                    <span aria-hidden="true"> &rarr;</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default FinancialReports;
