import {
    AcademicCapIcon,
    UserGroupIcon,
    BriefcaseIcon,
    BuildingLibraryIcon
} from '@heroicons/react/24/outline';
import { useState, useEffect } from 'react';
import { api } from '../../services/api';

const SpocDashboard = () => {
    const [stats, setStats] = useState([
        { name: 'Total Colleges', stat: '0', icon: BuildingLibraryIcon, change: '0%', changeType: 'neutral' },
        { name: 'Total Trainers', stat: '0', icon: UserGroupIcon, change: '0%', changeType: 'neutral' },
        { name: 'Total Students', stat: '0', icon: AcademicCapIcon, change: '0%', changeType: 'neutral' },
        { name: 'Active Jobs', stat: '0', icon: BriefcaseIcon, change: '0%', changeType: 'neutral' },
    ]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/dashboard/spoc');
                if (response.success) {
                    const backendStats = response.data.stats;
                    setStats([
                        { ...backendStats[0], icon: BuildingLibraryIcon },
                        { ...backendStats[1], icon: UserGroupIcon },
                        { ...backendStats[2], icon: AcademicCapIcon },
                        { ...backendStats[3], icon: BriefcaseIcon },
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
        { id: 1, type: 'system', content: 'Dashboard loaded', date: 'Just now' },
    ];

    function classNames(...classes) {
        return classes.filter(Boolean).join(' ');
    }


    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-semibold text-gray-900">SPOC Dashboard</h1>

            {/* Stats Grid */}
            <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((item) => (
                    <div
                        key={item.name}
                        className="relative overflow-hidden rounded-lg bg-white px-4 pt-5 pb-12 shadow sm:px-6 sm:pt-6"
                    >
                        <dt>
                            <div className="absolute rounded-md bg-indigo-500 p-3">
                                <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
                            </div>
                            <p className="ml-16 truncate text-sm font-medium text-gray-500">{item.name}</p>
                        </dt>
                        <dd className="ml-16 flex items-baseline pb-1 sm:pb-7">
                            <p className="text-2xl font-semibold text-gray-900">{item.stat}</p>
                            <p
                                className={classNames(
                                    item.changeType === 'increase' ? 'text-green-600' : 'text-red-600',
                                    'ml-2 flex items-baseline text-sm font-semibold'
                                )}
                            >
                                {item.change}
                            </p>
                        </dd>
                    </div>
                ))}
            </dl>

            {/* Recent Activity */}
            <div className="mt-8">
                <h2 className="text-lg font-medium text-gray-900">Recent Activity</h2>
                <div className="mt-4 overflow-hidden bg-white shadow sm:rounded-md">
                    <ul role="list" className="divide-y divide-gray-200">
                        {recentActivity.map((activity) => (
                            <li key={activity.id}>
                                <div className="px-4 py-4 sm:px-6">
                                    <div className="flex items-center justify-between">
                                        <p className="truncate text-sm font-medium text-indigo-600">{activity.content}</p>
                                        <div className="ml-2 flex-shrink-0 flex">
                                            <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                                {activity.type}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-2 sm:flex sm:justify-between">
                                        <div className="sm:flex">
                                            <p className="flex items-center text-sm text-gray-500">
                                                {activity.date}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default SpocDashboard;
