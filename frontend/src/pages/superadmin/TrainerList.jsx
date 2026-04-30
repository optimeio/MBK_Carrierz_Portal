import { useState, useEffect } from 'react';
import { EyeIcon, PencilSquareIcon, TrashIcon, PlusIcon, MagnifyingGlassIcon, UserCircleIcon, ChatBubbleLeftEllipsisIcon, KeyIcon } from '@heroicons/react/24/outline';
import { getTrainers, getTrainer, deleteTrainer } from '../../services/trainerService';
import TrainerProfileModal from '../../components/modals/TrainerProfileModal';
import AddTrainerModal from '../../components/modals/AddTrainerModal';
import EditTrainerModal from '../../components/modals/EditTrainerModal';
import PasswordConfirmationModal from '../../components/modals/PasswordConfirmationModal';
import { api } from '../../services/api';

const TrainerList = () => {
    const [trainers, setTrainers] = useState([]);
    const [pendingUsers, setPendingUsers] = useState([]);
    const [viewMode, setViewMode] = useState('all'); // 'all', 'pending'
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTrainer, setSelectedTrainer] = useState(null);

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [trainerToEdit, setTrainerToEdit] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [trainerToDelete, setTrainerToDelete] = useState(null);

    useEffect(() => {
        fetchTrainers();
        fetchPendingUsers();
    }, []);

    const fetchTrainers = async () => {
        try {
            setLoading(true);
            const response = await getTrainers(`?t=${Date.now()}`);
            setTrainers(response.data || response || []);
        } catch (err) {
            console.error('Failed to fetch trainers', err);
            setError('Failed to fetch trainers');
        } finally {
            setLoading(false);
        }
    };

    const fetchPendingUsers = async () => {
        try {
            const response = await api.get('/users/pending');
            if (response.success) {
                setPendingUsers(response.users || []);
            }
        } catch (err) {
            console.error('Failed to fetch pending users', err);
        }
    };

    const handleApproveUser = async (userId) => {
        try {
            const response = await api.put(`/users/${userId}/approve`);
            if (response.success) {
                alert('User approved successfully');
                fetchPendingUsers();
                fetchTrainers();
            }
        } catch (err) {
            console.error('Error approving user:', err);
            alert('Failed to approve user');
        }
    };



    const handleDeleteClick = (trainer, e) => {
        e.stopPropagation();
        setTrainerToDelete(trainer);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async (password) => {
        if (!trainerToDelete) return;

        try {
            // 1. Verify Password
            const verifyRes = await api.post('/users/verify-password', { password });
            if (!verifyRes.success) {
                throw new Error(verifyRes.message || 'Incorrect password');
            }

            // 2. Proceed with Delete
            await deleteTrainer(trainerToDelete.id);
            alert('Trainer deleted successfully');
            fetchTrainers(); // Refresh list
            setIsDeleteModalOpen(false);
            setTrainerToDelete(null);
        } catch (error) {
            console.error('Error deleting trainer:', error);
            alert(error.response?.data?.message || error.message || 'Failed to delete trainer');
            // Do NOT close modal on error so user can try again
            if (error.message.includes('password')) {
                throw error; // Let modal handle password error display
            }
        }
    };

    const handleTrainerClick = async (trainer) => {
        try {
            const response = await getTrainer(trainer.id, `?t=${new Date().getTime()}`);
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

        const isRejected = trainer.verificationStatus === 'rejected';

        return (name.includes(searchLower) ||
            email.includes(searchLower) ||
            trainerId.includes(searchLower)) && !isRejected;
    });

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <TrainerProfileModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                trainer={selectedTrainer}
                onEdit={() => {
                    setIsModalOpen(false);
                    setTrainerToEdit(selectedTrainer);
                    setIsEditModalOpen(true);
                }}
                onUpdate={async () => {
                    await fetchTrainers();
                    if (selectedTrainer) {
                        await handleTrainerClick(selectedTrainer);
                    }
                }}
            />

            <AddTrainerModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onTrainerAdded={fetchTrainers}
            />

            <EditTrainerModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                trainer={trainerToEdit}
                onUpdate={fetchTrainers}
            />

            <PasswordConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setTrainerToDelete(null);
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Trainer"
                message={`Are you sure you want to delete trainer "${trainerToDelete?.name || 'this trainer'}"? This action cannot be undone.`}
            />

            <div className="sm:flex sm:items-center justify-between">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">Trainers</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        Manage trainers and approve pending requests.
                    </p>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none flex items-center space-x-3">
                    <div className="isolate inline-flex rounded-md shadow-sm">
                        <button
                            type="button"
                            onClick={() => setViewMode('all')}
                            className={`relative inline-flex items-center rounded-l-md px-3 py-2 text-sm font-semibold ring-1 ring-inset ring-gray-300 focus:z-10 ${viewMode === 'all' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-900 hover:bg-gray-50'}`}
                        >
                            All Trainers
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('pending')}
                            className={`relative -ml-px inline-flex items-center rounded-r-md px-3 py-2 text-sm font-semibold ring-1 ring-inset ring-gray-300 focus:z-10 ${viewMode === 'pending' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-900 hover:bg-gray-50'}`}
                        >
                            Pending
                            {pendingUsers.length > 0 && (
                                <span className="ml-2 inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                                    {pendingUsers.length}
                                </span>
                            )}
                        </button>
                    </div>

                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                        Add Trainer
                    </button>

                </div>
            </div>

            {viewMode === 'all' && (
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
            )}


            <div className="mt-8 flex flex-col">
                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                            {viewMode === 'pending' ? (
                                pendingUsers.length === 0 ? (
                                    <div className="text-center py-10 text-gray-500">No pending approvals</div>
                                ) : (
                                    <table className="min-w-full divide-y divide-gray-300">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Name</th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Email</th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Requested Role</th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                                                <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                                    <span className="sr-only">Actions</span>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white">
                                            {pendingUsers.map((user) => (
                                                <tr key={user._id || user.id}>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{user.email}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{user.role}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        <span className="inline-flex rounded-full bg-yellow-100 px-2 text-xs font-semibold leading-5 text-yellow-800">
                                                            Pending
                                                        </span>
                                                    </td>
                                                    <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6 space-x-2">
                                                        <button
                                                            onClick={() => handleApproveUser(user._id || user.id)}
                                                            className="text-green-600 hover:text-green-900 font-bold"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleRejectUser(user._id || user.id)}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            Reject
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )
                            ) : (
                                loading ? (
                                    <div className="text-center py-10">Loading...</div>
                                ) : filteredTrainers.length === 0 ? (
                                    <div className="text-center py-10 text-gray-500">No trainers found</div>
                                ) : (
                                    <table className="min-w-full divide-y divide-gray-300">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th scope="col" className="relative py-3.5 pl-4 pr-3 sm:pl-6 w-20">
                                                    <span className="sr-only">Profile</span>
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Name
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    City
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    ID
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Specialization
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Phone
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Email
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
                                                    className="hover:bg-gray-50"
                                                >
                                                    <td
                                                        className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6 cursor-pointer"
                                                        onClick={() => handleTrainerClick(trainer)}
                                                    >
                                                        <div className="h-10 w-10 flex-shrink-0">
                                                            {trainer.profilePicture ? (
                                                                <img
                                                                    className="h-10 w-10 rounded-full object-cover"
                                                                    src={`http://localhost:5001${trainer.profilePicture}`}
                                                                    alt=""
                                                                    crossOrigin="anonymous"
                                                                />
                                                            ) : (
                                                                <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center text-white text-lg font-bold uppercase">
                                                                    {(trainer.userId?.name || trainer.name || 'T').charAt(0)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td
                                                        className="whitespace-nowrap px-3 py-4 text-sm font-medium text-gray-900 cursor-pointer"
                                                        onClick={() => handleTrainerClick(trainer)}
                                                    >
                                                        {trainer.userId?.name || trainer.name}
                                                    </td>
                                                    <td
                                                        className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 cursor-pointer"
                                                        onClick={() => handleTrainerClick(trainer)}
                                                    >
                                                        {trainer.city || trainer.userId?.city || 'N/A'}
                                                    </td>
                                                    <td
                                                        className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 cursor-pointer"
                                                        onClick={() => handleTrainerClick(trainer)}
                                                    >
                                                        <span className="font-mono text-gray-900">{trainer.trainerId || trainer.trainerCode || 'N/A'}</span>
                                                    </td>
                                                    <td
                                                        className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 cursor-pointer"
                                                        onClick={() => handleTrainerClick(trainer)}
                                                    >
                                                        {trainer.specialization || 'N/A'}
                                                    </td>
                                                    <td
                                                        className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 cursor-pointer"
                                                        onClick={() => handleTrainerClick(trainer)}
                                                    >
                                                        {trainer.userId?.phoneNumber || trainer.phone || 'N/A'}
                                                    </td>
                                                    <td
                                                        className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 cursor-pointer"
                                                        onClick={() => handleTrainerClick(trainer)}
                                                    >
                                                        {trainer.userId?.email || trainer.email}
                                                    </td>
                                                    <td
                                                        className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 cursor-pointer"
                                                        onClick={() => handleTrainerClick(trainer)}
                                                    >
                                                        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${trainer.verificationStatus === 'verified' ? 'bg-green-100 text-green-800' :
                                                            trainer.verificationStatus === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                            {trainer.verificationStatus || 'pending'}
                                                        </span>
                                                    </td>
                                                    <td
                                                        className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <button
                                                            onClick={(e) => handleDeleteClick(trainer, e)}
                                                            className="text-red-600 hover:text-red-900"
                                                            title="Delete"
                                                        >
                                                            <TrashIcon className="h-5 w-5" aria-hidden="true" />
                                                            <span className="sr-only">Delete</span>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrainerList;
