import { useState, useEffect } from 'react';
import { DocumentArrowUpIcon, CheckCircleIcon, XCircleIcon, ClockIcon, EyeIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { api } from '../../services/api';

const TrainerDocuments = () => {
    const [trainers, setTrainers] = useState([]);
    const [selectedTrainer, setSelectedTrainer] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTrainers = trainers.filter(trainer =>
        trainer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trainer.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trainer.phone?.includes(searchQuery)
    );

    useEffect(() => {
        fetchTrainers();
    }, []);

    const fetchTrainers = async () => {
        try {
            const data = await api.get('/trainers');
            // Backend returns array directly for /trainers
            if (Array.isArray(data)) {
                setTrainers(data);
            } else if (data.success) {
                setTrainers(data.data);
            }
        } catch (error) {
            console.error('Error fetching trainers:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTrainerDocuments = async (trainerId) => {
        try {
            const data = await api.get(`/trainer-documents/trainer/${trainerId}`);
            if (data.success) {
                setDocuments(data.data);
            }
        } catch (error) {
            console.error('Error fetching documents:', error);
            setDocuments([]);
        }
    };

    const handleTrainerSelect = (trainer) => {
        setSelectedTrainer(trainer);
        fetchTrainerDocuments(trainer.id);
    };

    const handleVerify = async (docId, status, comment = '') => {
        try {
            const data = await api.put(`/trainer-documents/${docId}/verify`, {
                verificationStatus: status,
                verificationComment: comment
            });

            if (data.success) {
                // Refresh documents
                fetchTrainerDocuments(selectedTrainer.id);
                alert(`Document ${status} successfully`);
            }
        } catch (error) {
            console.error('Error verifying document:', error);
            alert('Failed to verify document');
        }
    };

    const getDocumentTypeName = (type) => {
        const names = {
            'aadhar_front': 'Aadhar Card (Front)',
            'aadhar_back': 'Aadhar Card (Back)',
            'pan_front': 'PAN Card (Front)',
            'pan_back': 'PAN Card (Back)',
            'bank_document': 'Bank Passbook',
            'resume': 'Resume/CV'
        };
        return names[type] || type;
    };

    const getStatusBadge = (status) => {
        const styles = {
            'approved': 'bg-green-100 text-green-800',
            'pending': 'bg-yellow-100 text-yellow-800',
            'rejected': 'bg-red-100 text-red-800'
        };
        const icons = {
            'approved': CheckCircleIcon,
            'pending': ClockIcon,
            'rejected': XCircleIcon
        };
        const Icon = icons[status] || ClockIcon;

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
                <Icon className="h-4 w-4 mr-1" />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Trainer Documents</h1>
                <p className="mt-1 text-sm text-gray-500">View all uploaded trainer documents</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Trainers List */}
                <div className="lg:col-span-1">
                    <div className="bg-white shadow rounded-xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                            <h3 className="text-lg font-medium text-gray-900">All Trainers ({filteredTrainers.length})</h3>
                            <div className="mt-2">
                                <input
                                    type="text"
                                    placeholder="Search trainers..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>
                        </div>
                        <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
                            {filteredTrainers.length === 0 ? (
                                <p className="p-4 text-sm text-gray-500 text-center">No trainers found</p>
                            ) : (
                                filteredTrainers.map((trainer) => (
                                    <div
                                        key={trainer.id}
                                        onClick={() => handleTrainerSelect(trainer)}
                                        className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${selectedTrainer?.id === trainer.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''
                                            }`}
                                    >
                                        <p className="text-sm font-medium text-gray-900">{trainer.name || 'Unknown'}</p>
                                        <p className="text-xs text-gray-500 mt-1">{trainer.specialization || 'No specialization'}</p>
                                        <p className="text-xs text-gray-400 mt-1">{trainer.phone || 'No phone'}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Documents Display */}
                <div className="lg:col-span-2">
                    {selectedTrainer ? (
                        <div className="bg-white shadow rounded-xl overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                                <h3 className="text-lg font-medium text-gray-900">
                                    Documents - {selectedTrainer.name}
                                </h3>
                            </div>
                            <div className="p-6">
                                {documents.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-4">
                                        {documents.map((doc) => (
                                            <div key={doc._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <DocumentArrowUpIcon className="h-5 w-5 text-indigo-600" />
                                                            <p className="text-base font-semibold text-gray-900">
                                                                {getDocumentTypeName(doc.documentType)}
                                                            </p>
                                                        </div>
                                                        <p className="text-sm text-gray-500 mt-1">{doc.fileName}</p>
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            Size: {(doc.fileSize / 1024).toFixed(2)} KB
                                                        </p>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2">
                                                        {getStatusBadge(doc.verificationStatus)}

                                                        {/* Action Buttons */}
                                                        <div className="flex gap-2 mt-1">
                                                            <a
                                                                href={`http://localhost:5001${doc.filePath}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                                title="View Document"
                                                            >
                                                                <EyeIcon className="h-5 w-5" />
                                                            </a>
                                                            <button
                                                                onClick={async () => {
                                                                    try {
                                                                        const response = await fetch(`http://localhost:5001${doc.filePath}`);
                                                                        const blob = await response.blob();
                                                                        const url = window.URL.createObjectURL(blob);
                                                                        const a = document.createElement('a');
                                                                        a.href = url;
                                                                        a.download = doc.fileName;
                                                                        document.body.appendChild(a);
                                                                        a.click();
                                                                        window.URL.revokeObjectURL(url);
                                                                        document.body.removeChild(a);
                                                                    } catch (error) {
                                                                        console.error('Download failed:', error);
                                                                        alert('Failed to download document');
                                                                    }
                                                                }}
                                                                className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                                title="Download Document"
                                                            >
                                                                <ArrowDownTrayIcon className="h-5 w-5" />
                                                            </button>
                                                        </div>

                                                        {doc.verificationStatus === 'pending' && (
                                                            <div className="flex gap-2 mt-1">
                                                                <button
                                                                    onClick={() => handleVerify(doc._id, 'approved')}
                                                                    className="px-2 py-1 bg-green-50 text-green-700 text-xs font-medium rounded hover:bg-green-100 border border-green-200"
                                                                >
                                                                    Approve
                                                                </button>
                                                                <button
                                                                    onClick={() => {
                                                                        const reason = window.prompt('Enter rejection reason:');
                                                                        if (reason) {
                                                                            handleVerify(doc._id, 'rejected', reason);
                                                                        }
                                                                    }}
                                                                    className="px-2 py-1 bg-red-50 text-red-700 text-xs font-medium rounded hover:bg-red-100 border border-red-200"
                                                                >
                                                                    Reject
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Bank Details */}
                                                {doc.documentType === 'bank_document' && doc.accountNumber && (
                                                    <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                                        <p className="text-xs font-semibold text-gray-700 mb-2">Bank Details:</p>
                                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                                            <div>
                                                                <span className="text-gray-500">Account:</span>
                                                                <p className="font-medium text-gray-900">{doc.accountNumber}</p>
                                                            </div>
                                                            <div>
                                                                <span className="text-gray-500">Bank:</span>
                                                                <p className="font-medium text-gray-900">{doc.bankName}</p>
                                                            </div>
                                                            <div className="col-span-2">
                                                                <span className="text-gray-500">IFSC:</span>
                                                                <p className="font-medium text-gray-900">{doc.ifscCode}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Metadata */}
                                                <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between text-xs">
                                                    <div className="text-gray-500">
                                                        <p>Uploaded: {new Date(doc.createdAt).toLocaleString()}</p>
                                                        {doc.verifiedAt && (
                                                            <p className="text-green-600 mt-1">
                                                                Verified: {new Date(doc.verifiedAt).toLocaleString()}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Verification Comment */}
                                                {doc.verificationComment && (
                                                    <div className="mt-3 p-2 bg-gray-50 rounded text-xs text-gray-600 italic">
                                                        💬 {doc.verificationComment}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <DocumentArrowUpIcon className="mx-auto h-16 w-16 text-gray-400" />
                                        <p className="mt-4 text-base text-gray-500">No documents uploaded yet</p>
                                        <p className="mt-2 text-sm text-gray-400">Documents will appear here once the trainer uploads them</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white shadow rounded-xl p-16 text-center">
                            <DocumentArrowUpIcon className="mx-auto h-20 w-20 text-gray-300" />
                            <p className="mt-6 text-lg font-medium text-gray-500">Select a trainer to view documents</p>
                            <p className="mt-2 text-sm text-gray-400">Choose from the list on the left</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TrainerDocuments;
