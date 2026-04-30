import { useState } from 'react';

const PaymentTracking = () => {
    const [payments] = useState([
        { id: 1, trainer: 'Jane Smith', amount: 26400, date: '2023-11-05', method: 'Bank Transfer', transactionId: 'TXN123456789', status: 'Completed' },
        { id: 2, trainer: 'John Doe', amount: 20000, date: '2023-10-05', method: 'UPI', transactionId: 'UPI987654321', status: 'Completed' },
    ]);

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">Payment Tracking</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        History of all payments made to trainers.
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
                                            Trainer Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Amount
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Date
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Method
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Transaction ID
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {payments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                {payment.trainer}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm font-semibold text-gray-900">₹{payment.amount}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{payment.date}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{payment.method}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{payment.transactionId}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                <span className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
                                                    {payment.status}
                                                </span>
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

export default PaymentTracking;
