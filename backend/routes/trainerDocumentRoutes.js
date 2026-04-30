const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { TrainerDocument, Trainer } = require('../models');
const { authenticate } = require('../middleware/auth');
const scanFile = require('../middleware/virusScan');

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads/trainer-documents');
        try {
            await fs.mkdir(uploadDir, { recursive: true });
            cb(null, uploadDir);
        } catch (error) {
            cb(error);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 15 * 1024 * 1024 // 15MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only images and documents (PDF, DOC, DOCX) are allowed!'));
        }
    }
});

// Upload trainer document
router.post('/upload', authenticate, upload.single('document'), scanFile, async (req, res) => {
    try {
        const { documentType, accountNumber, bankName, ifscCode } = req.body;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        // Get trainer ID from user or targetTrainerId (for Super Admin)
        let trainer;

        if (req.body.targetTrainerId && ['SuperAdmin', 'Admin'].includes(req.user.role)) {
            trainer = await Trainer.findById(req.body.targetTrainerId);
        } else {
            trainer = await Trainer.findOne({ userId: req.user.id });
        }

        if (!trainer) {
            return res.status(404).json({
                success: false,
                message: 'Trainer profile not found'
            });
        }

        // Check if document already exists
        const existingDoc = await TrainerDocument.findOne({
            trainerId: trainer._id,
            documentType: documentType
        });

        const documentData = {
            trainerId: trainer._id,
            documentType,
            fileName: req.file.originalname,
            filePath: '/uploads/trainer-documents/' + req.file.filename,
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
            // Default to pending for admin verification
            verificationStatus: 'pending',
            verifiedAt: null,
            verificationComment: null
        };

        // Add bank details if it's a bank document
        if (documentType === 'bank_document' || documentType === 'bank_passbook') {
            documentData.accountNumber = accountNumber;
            documentData.bankName = bankName;
            documentData.ifscCode = ifscCode;
        }

        let document;
        if (existingDoc) {
            // Delete old file
            try {
                await fs.unlink(existingDoc.filePath);
            } catch (error) {
                console.log('Error deleting old file:', error);
            }
            // Update existing document
            Object.assign(existingDoc, documentData);
            await existingDoc.save();
            document = existingDoc;
        } else {
            // Create new document
            document = await TrainerDocument.create(documentData);
        }

        // Update Trainer model with document path and status
        const relativePath = '/uploads/trainer-documents/' + req.file.filename;
        const updateFields = {};
        if (documentType === 'aadhar_front') {
            updateFields['documents.aadhar.front'] = relativePath;
            updateFields['documents.aadhar.verified'] = false;
        } else if (documentType === 'aadhar_back') {
            updateFields['documents.aadhar.back'] = relativePath;
            updateFields['documents.aadhar.verified'] = false;
        } else if (documentType === 'pan_front') {
            updateFields['documents.pan.file'] = relativePath;
            updateFields['documents.pan.verified'] = false;
        } else if (documentType === 'degree_certificate') {
            updateFields['documents.degreeCertificate.file'] = relativePath;
            updateFields['documents.degreeCertificate.verified'] = false;
        } else if (documentType === 'resume') {
            updateFields['documents.resume.file'] = relativePath;
            updateFields['documents.resume.verified'] = false;
        } else if (documentType === 'bank_passbook' || documentType === 'bank_document') {
            updateFields['documents.bank.passbook'] = relativePath;
            updateFields['documents.bank.verified'] = false;
            updateFields['documents.bank.accountNumber'] = accountNumber;
            updateFields['documents.bank.branchName'] = bankName; // Fixed: bankName -> branchName
            updateFields['documents.bank.ifscCode'] = ifscCode;
        }

        console.log('Document Type:', documentType);
        console.log('Update Fields:', updateFields);

        const result = await Trainer.findByIdAndUpdate(trainer._id, { $set: updateFields }, { new: true });
        console.log('Update Result Documents:', JSON.stringify(result.documents, null, 2));

        res.json({
            success: true,
            message: 'Document uploaded successfully',
            data: {
                id: document._id,
                documentType: document.documentType,
                fileName: document.fileName,
                verificationStatus: document.verificationStatus,
                uploadDate: document.createdAt
            }
        });
    } catch (error) {
        console.error('Error uploading document:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload document',
            error: error.message
        });
    }
});

// Get trainer documents
router.get('/my-documents', authenticate, async (req, res) => {
    try {
        const trainer = await Trainer.findOne({ userId: req.user.id });

        if (!trainer) {
            return res.status(404).json({
                success: false,
                message: 'Trainer profile not found'
            });
        }

        const documents = await TrainerDocument.find({ trainerId: trainer._id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: documents
        });
    } catch (error) {
        console.error('Error fetching documents:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch documents',
            error: error.message
        });
    }
});

// Get documents for specific trainer (Super Admin)
router.get('/trainer/:trainerId', authenticate, async (req, res) => {
    try {
        const { trainerId } = req.params;

        const documents = await TrainerDocument.find({ trainerId })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: documents
        });
    } catch (error) {
        console.error('Error fetching trainer documents:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch documents',
            error: error.message
        });
    }
});

// Verify document (Super Admin only)
router.put('/:id/verify', authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const { verificationStatus, verificationComment } = req.body;

        if (!['approved', 'rejected'].includes(verificationStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid verification status'
            });
        }

        const document = await TrainerDocument.findById(id);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        document.verificationStatus = verificationStatus;
        document.verificationComment = verificationComment;
        document.verifiedBy = req.user.id;
        document.verifiedAt = new Date();
        await document.save();

        res.json({
            success: true,
            message: 'Document verification updated',
            data: document
        });
    } catch (error) {
        console.error('Error verifying document:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify document',
            error: error.message
        });
    }
});

module.exports = router;
