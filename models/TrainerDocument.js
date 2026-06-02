const mongoose = require('mongoose');

const trainerDocumentSchema = new mongoose.Schema({
    trainerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trainer',
        required: true,
    },
    documentType: {
        type: String,
        enum: ['aadhar_front', 'aadhar_back', 'pan_front', 'pan_back', 'degree_certificate', 'bank_passbook', 'bank_document', 'resume'],
        required: true,
    },
    fileName: {
        type: String,
        required: true,
    },
    filePath: {
        type: String,
        required: true,
    },
    fileSize: {
        type: Number,
        default: null,
    },
    mimeType: {
        type: String,
        default: null,
    },
    verificationStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
    },
    verificationComment: {
        type: String,
        default: null,
    },
    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    verifiedAt: {
        type: Date,
        default: null,
    },
    // Bank details stored with bank document
    accountNumber: {
        type: String,
        default: null,
    },
    bankName: {
        type: String,
        default: null,
    },
    ifscCode: {
        type: String,
        default: null,
    },
}, {
    timestamps: true,
});

const TrainerDocument = mongoose.model('TrainerDocument', trainerDocumentSchema);

module.exports = TrainerDocument;
