import { useState, useEffect } from 'react';
import { ClipboardDocumentCheckIcon, PlusIcon, TrashIcon, PencilSquareIcon, EyeIcon, EyeSlashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import SystemAccountModal from '../../components/modals/SystemAccountModal';
import PasswordConfirmationModal from '../../components/modals/PasswordConfirmationModal';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const SystemAccounts = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const { currentUser } = useAuth();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [visiblePasswords, setVisiblePasswords] = useState({});
    const [searchTerm, setSearchTerm] = useState('');

    // Delete Confirmation State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);

    // Fetch users on mount
    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/users');
            if (response.success) {
                setUsers(response.users);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            alert('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const togglePasswordVisibility = (userId) => {
        setVisiblePasswords(prev => ({
            ...prev,
            [userId]: !prev[userId]
        }));
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        alert('Copied to clipboard!');
    };

    const handleAddAccount = () => {
        setSelectedUser(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (user) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleSaveAccount = async (accountData) => {
        try {
            let response;
            if (selectedUser) {
                // Update existing user
                response = await api.put(`/users/${selectedUser.id || selectedUser._id}`, accountData);
            } else {
                // Create new user
                response = await api.post('/users', accountData);
            }

            if (response.success) {
                alert(selectedUser ? 'User updated successfully!' : 'User created successfully!');
                fetchUsers(); // Refresh list
            } else {
                alert(response.message);
            }
        } catch (error) {
            console.error('Error saving account:', error);
            if (error.response?.data?.message) {
                alert(error.response.data.message);
            } else {
                alert('Failed to save account');
            }
        }
    };

    const handleDeleteClick = (userId, userName) => {
        setUserToDelete({ id: userId, name: userName });
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async (password) => {
        if (!userToDelete) return;

        try {
            // 1. Verify Password
            const verifyRes = await api.post('/users/verify-password', { password });
            if (!verifyRes.success) {
                throw new Error(verifyRes.message || 'Incorrect password');
            }

            // 2. Proceed with Delete
            const response = await api.delete(`/users/${userToDelete.id}`);
            if (response.success) {
                alert('User deleted successfully');
                setIsDeleteModalOpen(false);
                setUserToDelete(null);
                fetchUsers(); // Refresh list
            } else {
                throw new Error('Failed to delete user');
            }
        } catch (error) {
            console.error('Delete error:', error);
            // Re-throw to be caught by the modal form
            throw new Error(error.response?.data?.message || error.message || 'Failed to delete user');
        }
    };

    const filteredUsers = users.filter(user =>
        (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">User Management</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        View system access credentials and create new accounts.
                    </p>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                        type="button"
                        onClick={handleAddAccount}
                        className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                    >
                        <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                        Create User
                    </button>
                </div>
            </div>

            <div className="mt-4 max-w-md">
                <div className="relative rounded-md shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    </div>
                    <input
                        type="text"
                        className="block w-full rounded-md border-0 py-1.5 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        placeholder="Search by name or email"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Static Credentials Table */}
            <div className="mt-8 flex flex-col">
                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                            Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Role
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Email (ID)
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Password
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
                                    {loading ? (
                                        <tr>
                                            <td colSpan="6" className="text-center py-4 text-gray-500">Loading users...</td>
                                        </tr>
                                    ) : filteredUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="text-center py-4 text-gray-500">No users found</td>
                                        </tr>
                                    ) : (
                                        filteredUsers.map((user) => (
                                            <tr key={user.id || user._id}>
                                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                    {user.name || 'N/A'}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-700">
                                                    {user.role}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                    {user.email}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                    <div className="flex items-center space-x-2">
                                                        <span className="font-mono">
                                                            {visiblePasswords[user.id || user._id] ? (
                                                                user.plainPassword || 'Encrypted'
                                                            ) : (
                                                                '••••••••'
                                                            )}
                                                        </span>
                                                        <button
                                                            onClick={() => togglePasswordVisibility(user.id || user._id)}
                                                            className="text-gray-400 hover:text-gray-600 focus:outline-none"
                                                            title={visiblePasswords[user.id || user._id] ? "Hide Password" : "Show Password"}
                                                        >
                                                            {visiblePasswords[user.id || user._id] ? (
                                                                <EyeSlashIcon className="h-4 w-4" />
                                                            ) : (
                                                                <EyeIcon className="h-4 w-4" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 font-mono">
                                                    {user.isActive ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                            Inactive
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                    <button
                                                        onClick={() => copyToClipboard(user.email)}
                                                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                                                        title="Copy Email"
                                                    >
                                                        <ClipboardDocumentCheckIcon className="h-5 w-5" aria-hidden="true" />
                                                        <span className="sr-only">Copy Email</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleEditClick(user)}
                                                        className="text-blue-600 hover:text-blue-900 mr-4"
                                                        title="Edit User"
                                                    >
                                                        <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />
                                                        <span className="sr-only">Edit</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteClick(user.id || user._id, user.name)}
                                                        className="text-red-600 hover:text-red-900"
                                                        title="Delete User"
                                                    >
                                                        <TrashIcon className="h-5 w-5" aria-hidden="true" />
                                                        <span className="sr-only">Delete</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <SystemAccountModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveAccount}
                initialData={selectedUser}
                currentUserRole={currentUser?.role}
            />

            <PasswordConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setUserToDelete(null);
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Account"
                message={`Are you sure you want to delete the account for "${userToDelete?.name}"? Please enter your password to confirm.`}
            />
        </div >
    );
};

export default SystemAccounts;
