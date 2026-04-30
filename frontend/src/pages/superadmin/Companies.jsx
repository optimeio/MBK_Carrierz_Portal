import { useState, useEffect } from 'react';
import { PlusIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { api } from '../../services/api';
import CompanyModal from '../../components/modals/CompanyModal';
import PasswordConfirmationModal from '../../components/modals/PasswordConfirmationModal';

const Companies = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [companyToDelete, setCompanyToDelete] = useState(null);

    useEffect(() => {
        fetchCompanies();
    }, []);

    const fetchCompanies = async () => {
        try {
            const response = await api.get('/companies');
            setCompanies(response || []);
        } catch (error) {
            console.error('Error fetching companies:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingCompany(null);
        setIsModalOpen(true);
    };

    const handleEdit = (company) => {
        setEditingCompany(company);
        setIsModalOpen(true);
    };

    const handleDeleteClick = (company) => {
        setCompanyToDelete(company);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async (password) => {
        if (!companyToDelete) return;

        try {
            // 1. Verify Password
            const verifyRes = await api.post('/users/verify-password', { password });
            if (!verifyRes.success) {
                throw new Error(verifyRes.message || 'Incorrect password');
            }

            // 2. Proceed with Delete
            await api.delete(`/companies/${companyToDelete._id}`);
            fetchCompanies();
            setIsDeleteModalOpen(false);
            setCompanyToDelete(null);
        } catch (error) {
            console.error('Error deleting company:', error);
            alert(error.response?.data?.message || error.message || 'Failed to delete company');
            if (error.message.includes('password')) {
                throw error;
            }
        }
    };

    const handleSave = async (data) => {
        try {
            if (editingCompany) {
                await api.put(`/companies/${editingCompany._id}`, data);
            } else {
                await api.post('/companies', data);
            }
            fetchCompanies();
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error saving company:', error);
        }
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">Companies</h1>
                    <p className="mt-2 text-sm text-gray-700">
                        A list of all the companies and colleges using the platform.
                    </p>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                        type="button"
                        onClick={handleAdd}
                        className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                    >
                        <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                        Add Company
                    </button>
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
                                            Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Admin Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Email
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
                                    {companies.map((company) => (
                                        <tr key={company._id}>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                <a href={`/companies/${company._id}`} className="text-indigo-600 hover:text-indigo-900">
                                                    {company.name}
                                                </a>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{company.adminName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{company.email}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{company.phone}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${company.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {company.status || 'Active'}
                                                </span>
                                            </td>
                                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                <button
                                                    onClick={() => handleEdit(company)}
                                                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                                                >
                                                    <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />
                                                    <span className="sr-only">Edit, {company.name}</span>
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(company)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    <TrashIcon className="h-5 w-5" aria-hidden="true" />
                                                    <span className="sr-only">Delete, {company.name}</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <CompanyModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                initialData={editingCompany}
            />

            <PasswordConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setCompanyToDelete(null);
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Company"
                message={`Are you sure you want to delete company "${companyToDelete?.name || 'this company'}"? This action cannot be undone.`}
            />
        </div>
    );
};

export default Companies;
