import { useState, useEffect } from 'react';
import { CurrencyRupeeIcon, CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import { getSalaries, processSalaryPayment } from '../../services/salaryService';

const SalaryCalculation = () => {
    const [salaryData, setSalaryData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    useEffect(() => {
        fetchSalaries();
    }, []);

    const fetchSalaries = async () => {
        try {
            setLoading(true);
            setError(null);

            // Mock Data Simulation (replacing API call for demo)
            // In a real app, this would come from the backend based on attendance records
            const mockData = [
                {
                    id: 1,
                    trainer: { User: { name: 'John Doe' } },
                    month: 'November',
                    year: '2023',
                    workingDays: 22,
                    presentDays: 20, // This would be aggregated from approved attendance
                    salaryPerDay: 2000,
                    status: 'Pending'
                },
                {
                    id: 2,
                    trainer: { User: { name: 'Jane Smith' } },
                    month: 'November',
                    year: '2023',
                    workingDays: 22,
                    presentDays: 22,
                    salaryPerDay: 2500,
                    status: 'Paid'
                }
            ];

            // Simulate network delay
            await new Promise(resolve => setTimeout(resolve, 800));

            // Transform data for UI and Calculate Salary
            const formattedSalaries = mockData.map(s => ({
                id: s.id,
                trainer: s.trainer?.User?.name || 'Unknown',
                month: `${s.month} ${s.year}`,
                workingDays: s.workingDays,
                presentDays: s.presentDays,
                salaryPerDay: s.salaryPerDay,
                totalSalary: s.presentDays * s.salaryPerDay, // Calculation Logic
                status: s.status,
                account: '**** 1234'
            }));
            setSalaryData(formattedSalaries);
        } catch (err) {
            console.error('Error fetching salaries:', err);
            setError('Failed to load salary data');
        } finally {
            setLoading(false);
        }
    };

    const handleProcessPayment = async (id) => {
        // Optimistic update
        setSalaryData(salaryData.map(s =>
            s.id === id ? { ...s, status: 'Processing' } : s
        ));

        try {
            await processSalaryPayment(id);
            setSuccessMessage('Payment processed successfully!');
            setTimeout(() => setSuccessMessage(null), 3000);
            fetchSalaries(); // Refresh data
        } catch (err) {
            console.error('Error processing payment:', err);
            setError(err.response?.data?.message || 'Failed to process payment');
            fetchSalaries(); // Revert optimistic update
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
                    <h1 className="text-2xl font-bold text-gray-900">Salary Calculation</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Monthly salary calculations and payment processing.
                    </p>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                        Generate Payslips
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">Total Pending</dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">₹32,000</dd>
                    <div className="mt-2 flex items-center text-sm text-red-600">
                        <ClockIcon className="mr-1.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                        2 Trainers
                    </div>
                </div>
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">Total Paid (This Month)</dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">₹26,400</dd>
                    <div className="mt-2 flex items-center text-sm text-green-600">
                        <CheckCircleIcon className="mr-1.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                        1 Trainer
                    </div>
                </div>
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">Next Payout Date</dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">Nov 05</dd>
                    <div className="mt-2 flex items-center text-sm text-gray-500">
                        <CurrencyRupeeIcon className="mr-1.5 h-5 w-5 flex-shrink-0 text-gray-400" aria-hidden="true" />
                        Automated
                    </div>
                </div>
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="mt-8 text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <p className="mt-2 text-sm text-gray-500">Loading salary data...</p>
                </div>
            ) : (
                <div className="mt-8 flex flex-col">
                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Trainer Name</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Month</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Attendance</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Daily Rate</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Total Salary</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Account</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                                            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                                <span className="sr-only">Actions</span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {salaryData.map((record) => (
                                            <tr key={record.id} className="hover:bg-gray-50">
                                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                    {record.trainer}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{record.month}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                    <span className="font-medium text-gray-900">{record.presentDays}</span>
                                                    <span className="text-gray-400"> / {record.workingDays}</span>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">₹{record.salaryPerDay}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm font-semibold text-gray-900">₹{record.totalSalary}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 font-mono">{record.account}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                    <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${record.status === 'Paid' ? 'bg-green-100 text-green-800' :
                                                        record.status === 'Processing' ? 'bg-blue-100 text-blue-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {record.status}
                                                    </span>
                                                </td>
                                                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                    {record.status === 'Pending' && (
                                                        <button
                                                            onClick={() => handleProcessPayment(record.id)}
                                                            className="text-indigo-600 hover:text-indigo-900 font-medium"
                                                        >
                                                            Process Payment
                                                        </button>
                                                    )}
                                                    {record.status === 'Processing' && (
                                                        <span className="text-gray-400 italic">Processing...</span>
                                                    )}
                                                    {record.status === 'Paid' && (
                                                        <button className="text-gray-400 hover:text-gray-600">
                                                            View Receipt
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SalaryCalculation;
