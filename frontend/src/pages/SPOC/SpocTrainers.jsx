import { useState, useEffect } from 'react';
import { UserCircleIcon, CalendarIcon, ChartBarIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { getTrainers, getTrainer } from '../../services/trainerService';
import { getColleges } from '../../services/collegeService';
import TrainerProfileModal from '../../components/modals/TrainerProfileModal';

const CompanyTrainers = () => {
    const [trainers, setTrainers] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTrainer, setSelectedTrainer] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Fetch trainers and colleges on mount
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [trainersData, collegesData] = await Promise.all([
                getTrainers(),
                getColleges()
            ]);
            setTrainers(trainersData.data || trainersData);
            setColleges(collegesData.data || collegesData);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load data');
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleTrainerClick = async (trainer) => {
        try {
            // Fetch full trainer details including docs and stats
            const response = await getTrainer(trainer.id);
            setSelectedTrainer(response.data.data || response.data);
            setIsModalOpen(true);
        } catch (error) {
            console.error('Error fetching trainer details:', error);
            alert('Failed to load trainer details');
        }
    };

    const filteredTrainers = trainers.filter(trainer => {
        const searchLower = searchTerm.toLowerCase();
        const name = (trainer.userId?.name || trainer.name || '').toLowerCase();
        const email = (trainer.userId?.email || trainer.email || '').toLowerCase();
        const trainerId = (trainer.trainerId || '').toLowerCase();

        return name.includes(searchLower) ||
            email.includes(searchLower) ||
            trainerId.includes(searchLower);
    });

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <TrainerProfileModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                trainer={selectedTrainer}
                onUpdate={() => {
                    fetchData();
                    if (selectedTrainer) handleTrainerClick(selectedTrainer); // Refresh modal data
                }}
            />

            {/* Error Message */}
            {error && (
                <div className="mb-4 p-4 bg-red-50 text-red-800 rounded-md">
                    <p className="text-sm">{error}</p>
                </div>
            )}

            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">Trainers</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        View trainer schedules, performance analytics, and manage documents.
                    </p>
                </div>
            </div>

            {/* Search Bar */}
            <div className="mt-4 max-w-md">
                <div className="relative rounded-md shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    </div>
                    <input
                        type="text"
                        className="block w-full rounded-md border-0 py-1.5 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        placeholder="Search by name, email, or ID"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="mt-8 text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <p className="mt-2 text-sm text-gray-500">Loading trainers...</p>
                </div>
            ) : (
                <div className="mt-8 flex flex-col">
                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                {filteredTrainers.length === 0 ? (
                                    <div className="bg-white p-12 text-center">
                                        <UserCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
                                        <h3 className="mt-2 text-sm font-medium text-gray-900">No trainers found</h3>
                                        <p className="mt-1 text-sm text-gray-500">
                                            Try adjusting your search or contact Super Admin to add trainers.
                                        </p>
                                    </div>
                                ) : (
                                    <table className="min-w-full divide-y divide-gray-300">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                    Trainer
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Trainer ID
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Specialization
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Phone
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
                                            {filteredTrainers.map((trainer) => (
                                                <tr
                                                    key={trainer.id}
                                                    className="hover:bg-gray-50 cursor-pointer"
                                                    onClick={() => handleTrainerClick(trainer)}
                                                >
                                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                        <div className="flex items-center">
                                                            <div className="h-10 w-10 flex-shrink-0">
                                                                <UserCircleIcon className="h-10 w-10 text-gray-300" aria-hidden="true" />
                                                            </div>
                                                            <div className="ml-4">
                                                                <div className="font-medium text-gray-900">
                                                                    {trainer.userId?.name || trainer.name || 'N/A'}
                                                                </div>
                                                                <div className="text-gray-500">
                                                                    {trainer.userId?.email || trainer.email || ''}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                                                            {trainer.trainerId || 'Pending'}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        {trainer.specialization || 'Not specified'}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        {trainer.phone || 'N/A'}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${trainer.verificationStatus === 'verified'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                            {trainer.verificationStatus || 'pending'}
                                                        </span>
                                                    </td>
                                                    <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                        <div className="flex justify-end space-x-3" onClick={(e) => e.stopPropagation()}>
                                                            <Link
                                                                to={`/spoc/trainers/${trainer.id}/analytics`}
                                                                className="text-indigo-600 hover:text-indigo-900 flex items-center"
                                                                title="Manage Trainer"
                                                            >
                                                                <ChartBarIcon className="h-5 w-5 mr-1" />
                                                                <span className="hidden sm:inline">Manage</span>
                                                            </Link>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompanyTrainers;
