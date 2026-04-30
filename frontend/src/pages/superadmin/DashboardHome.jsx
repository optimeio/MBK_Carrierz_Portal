import {
    BuildingOfficeIcon,
    UsersIcon,
    CurrencyRupeeIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';
import StatsCard from '../../components/common/StatsCard';
import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Setup2FA from '../../components/modals/Setup2FA';

const DashboardHome = () => {
    const [stats, setStats] = useState([
        { title: 'Total Companies', value: '0', icon: BuildingOfficeIcon, change: '+0', changeType: 'neutral' },
        { title: 'Active Trainers', value: '0', icon: UsersIcon, change: '+0', changeType: 'neutral' },
        { title: 'Total Revenue', value: '₹0', icon: CurrencyRupeeIcon, change: '+0%', changeType: 'neutral' },
        { title: 'Pending Verifications', value: '0', icon: CheckCircleIcon, change: '0', changeType: 'neutral' },
    ]);
    const [loading, setLoading] = useState(true);

    const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/dashboard/super-admin');
                if (response.success) {
                    // Map icon strings back to components if needed, or just update values
                    // The backend returns the structure, but we need to attach icons on frontend
                    const backendStats = response.data.stats;

                    setStats([
                        { ...backendStats[0], icon: BuildingOfficeIcon },
                        { ...backendStats[1], icon: UsersIcon },
                        { ...backendStats[2], icon: CurrencyRupeeIcon },
                        { ...backendStats[3], icon: CheckCircleIcon },
                    ]);
                }
            } catch (error) {
                console.error('Error fetching dashboard stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const recentActivity = [
        { id: 1, user: 'System', action: 'Dashboard loaded', time: 'Just now' },
    ];

    return (
        <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 flex justify-between items-center">
                <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
                <button
                    onClick={() => setIs2FAModalOpen(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                    Setup 2FA
                </button>
            </div>

            <Setup2FA isOpen={is2FAModalOpen} onClose={() => setIs2FAModalOpen(false)} />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                {/* Stats Grid */}
                <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {stats.map((item) => (
                        <StatsCard key={item.title} {...item} />
                    ))}
                </div>

                {/* Recent Activity */}
                <div className="mt-8">
                    <h2 className="text-lg leading-6 font-medium text-gray-900">Recent Activity</h2>
                    <div className="mt-4 flex flex-col">
                        <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                            <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                                <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    User/Entity
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Action
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Time
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {recentActivity.map((activity) => (
                                                <tr key={activity.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {activity.user}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {activity.action}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {activity.time}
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
            </div>
        </div>
    );
};

export default DashboardHome;
