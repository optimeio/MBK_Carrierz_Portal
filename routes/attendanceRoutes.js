const express = require('express');
const router = express.Router();
const { uploadAttendance, uploadManual } = require('../config/upload');
const { Attendance, Trainer, College, Schedule, User } = require('../models');

// Trainer uploads attendance with image and signature
// Check In
router.post('/check-in', uploadAttendance, async (req, res) => {
    try {
        const { trainerId, collegeId, scheduleId, dayNumber, checkInTime, latitude, longitude, studentsPresent, studentsAbsent } = req.body;

        // Validate required fields
        if (!trainerId || !collegeId || !scheduleId) {
            return res.status(400).json({
                success: false,
                message: 'Trainer ID, College ID, and Schedule ID are required'
            });
        }

        // Get file paths
        const attendancePdfUrl = req.files?.attendancePdf ? req.files.attendancePdf[0].path : null;

        // Check for existing attendance (e.g. for re-check-in after rejection)
        let attendance = await Attendance.findOne({ scheduleId });

        if (attendance) {
            // Update existing record
            attendance.checkInTime = checkInTime || new Date().toTimeString().split(' ')[0];
            if (attendancePdfUrl) attendance.attendancePdfUrl = attendancePdfUrl;
            if (latitude) attendance.latitude = latitude;
            if (longitude) attendance.longitude = longitude;
            attendance.studentsPresent = studentsPresent || 0;
            attendance.studentsAbsent = studentsAbsent || 0;
            attendance.verificationStatus = 'pending'; // Reset status to pending
            attendance.status = 'Present';
            attendance.rejectionReason = undefined; // Clear previous rejection reason
            await attendance.save();
        } else {
            // Create new attendance record
            attendance = await Attendance.create({
                trainerId,
                collegeId,
                scheduleId,
                dayNumber: dayNumber || null,
                date: new Date(),
                checkInTime: checkInTime || new Date().toTimeString().split(' ')[0],
                attendancePdfUrl,
                latitude: latitude || null,
                longitude: longitude || null,
                uploadedBy: 'trainer',
                isManualEntry: false,
                status: 'Present',
                studentsPresent: studentsPresent || 0,
                studentsAbsent: studentsAbsent || 0,
                verificationStatus: 'pending'
            });
        }

        // Update Schedule status to 'inprogress' and update subject if provided
        const scheduleUpdate = { status: 'inprogress' };
        if (req.body.syllabus) {
            scheduleUpdate.subject = req.body.syllabus;
        }
        await Schedule.findByIdAndUpdate(scheduleId, scheduleUpdate);

        res.status(201).json({
            success: true,
            message: 'Check-in successful',
            data: attendance
        });
    } catch (error) {
        console.error('Error during check-in:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to check in',
            error: error.message
        });
    }
});

// Check Out
router.post('/check-out', uploadAttendance, async (req, res) => {
    try {
        const { scheduleId, checkOutTime, latitude, longitude, location } = req.body;



        if (!scheduleId) {
            return res.status(400).json({
                success: false,
                message: 'Schedule ID is required'
            });
        }

        // Find attendance record for this schedule
        const attendance = await Attendance.findOne({ scheduleId });

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: 'Attendance record not found for this schedule'
            });
        }

        // Get file paths
        // Get file paths
        let checkOutGeoImageUrls = [];
        if (req.files?.checkOutGeoImage) {
            checkOutGeoImageUrls = req.files.checkOutGeoImage.map(file => file.path);
        }
        const checkOutGeoImageUrl = checkOutGeoImageUrls.length > 0 ? checkOutGeoImageUrls[0] : null;
        const signatureUrl = req.files?.checkOutSignature ? req.files.checkOutSignature[0].path : null;

        // Handle activity photos and videos
        let activityPhotos = attendance.activityPhotos || [];
        if (req.files?.activityPhotos) {
            const newPhotos = req.files.activityPhotos.map(file => file.path);
            activityPhotos = [...activityPhotos, ...newPhotos];
        }

        let activityVideos = attendance.activityVideos || [];
        if (req.files?.activityVideos) {
            const newVideos = req.files.activityVideos.map(file => file.path);
            activityVideos = [...activityVideos, ...newVideos];
        }

        // Update attendance
        attendance.checkOutTime = checkOutTime || new Date().toTimeString().split(' ')[0];
        if (checkOutGeoImageUrls.length > 0) {
            attendance.checkOutGeoImageUrls = checkOutGeoImageUrls;
            attendance.checkOutGeoImageUrl = checkOutGeoImageUrls[0];
        }
        if (signatureUrl) attendance.signatureUrl = signatureUrl;
        if (latitude) attendance.latitude = latitude;
        if (longitude) attendance.longitude = longitude;
        if (location) attendance.location = location;
        attendance.activityPhotos = activityPhotos;
        attendance.activityVideos = activityVideos;

        // Reset verification status to pending so SPOC can verify the check-out details
        attendance.verificationStatus = 'pending';
        attendance.geoVerificationStatus = 'pending';

        await attendance.save();

        // Update Schedule status to 'completed'
        await Schedule.findByIdAndUpdate(scheduleId, { status: 'completed' });

        res.json({
            success: true,
            message: 'Check-out successful',
            data: attendance
        });
    } catch (error) {
        console.error('Error during check-out:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to check out',
            error: error.message
        });
    }
});

// Get attendance by schedule ID
router.get('/schedule/:scheduleId', async (req, res) => {
    try {
        const attendance = await Attendance.find({ scheduleId: req.params.scheduleId })
            .populate('trainerId')
            .populate('collegeId')
            .populate('verifiedBy', 'id name')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: attendance
        });
    } catch (error) {
        console.error('Error fetching attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch attendance',
            error: error.message
        });
    }
});

// Get attendance by trainer ID
router.get('/trainer/:trainerId', async (req, res) => {
    try {
        const { month, year } = req.query;
        let filter = { trainerId: req.params.trainerId };

        if (month && year) {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0);
            filter.date = { $gte: startDate, $lte: endDate };
        }

        const attendance = await Attendance.find(filter)
            .populate('collegeId', 'name')
            .populate('scheduleId')
            .sort({ date: -1 });

        res.json({
            success: true,
            count: attendance.length,
            data: attendance
        });
    } catch (error) {
        console.error('Error fetching trainer attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch attendance',
            error: error.message
        });
    }
});

// Get all attendance records (for SPOC Admin verification page)
router.get('/', async (req, res) => {
    try {
        const attendance = await Attendance.find({})
            .populate({
                path: 'trainerId',
                populate: { path: 'userId', select: 'name email' }
            })
            .populate({
                path: 'collegeId',
                select: 'name latitude longitude companyId',
                populate: { path: 'companyId', select: 'name' }
            })
            .populate({
                path: 'scheduleId',
                populate: { path: 'courseId', select: 'name' }
            })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: attendance
        });
    } catch (error) {
        console.error('Error fetching attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch attendance',
            error: error.message
        });
    }
});

// Get pending attendance for verification
router.get('/pending', async (req, res) => {
    try {
        const attendance = await Attendance.find({ verificationStatus: 'pending' })
            .populate({
                path: 'trainerId',
                populate: { path: 'userId', select: 'name email' }
            })
            .populate('collegeId', 'name latitude longitude company')
            .populate({
                path: 'scheduleId',
                populate: { path: 'courseId' } // Changed from 'course' to 'courseId' if that's the field name
            })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: attendance
        });
    } catch (error) {
        console.error('Error fetching pending attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pending attendance',
            error: error.message
        });
    }
});

// Manual attendance entry (SPOC Admin)
router.post('/manual', uploadManual, async (req, res) => {
    try {
        const {
            trainerId,
            collegeId,
            scheduleId,
            dayNumber,
            date,
            status,
            remarks,
            studentsPresent,
            studentsAbsent
        } = req.body;

        if (!trainerId || !collegeId || !date) {
            return res.status(400).json({
                success: false,
                message: 'Trainer ID, College ID, and Date are required'
            });
        }

        const attendance = await Attendance.create({
            trainerId,
            collegeId,
            scheduleId: scheduleId || null,
            dayNumber: dayNumber || null,
            date: new Date(date),
            status: status || 'Present',
            remarks,
            uploadedBy: 'admin',
            isManualEntry: true,
            studentsPresent: studentsPresent || 0,
            studentsAbsent: studentsAbsent || 0,
            verificationStatus: 'approved',
            verifiedAt: new Date()
        });

        res.status(201).json({
            success: true,
            message: 'Manual attendance created successfully',
            data: attendance
        });
    } catch (error) {
        console.error('Error creating manual attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create manual attendance',
            error: error.message
        });
    }
});

// Daily attendance entry for HR (no college required)
router.post('/trainer-daily', async (req, res) => {
    try {
        const { trainerId, date, status, remarks } = req.body;

        if (!trainerId || !date || !status) {
            return res.status(400).json({
                success: false,
                message: 'Trainer ID, Date, and Status are required'
            });
        }

        // Check if attendance already exists for this trainer and date
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        let attendance = await Attendance.findOne({
            trainerId,
            date: { $gte: startOfDay, $lte: endOfDay },
            collegeId: null // Only check for general attendance
        });

        if (attendance) {
            attendance.status = status;
            attendance.remarks = remarks;
            attendance.verifiedAt = new Date(); // Auto-verify
            await attendance.save();
        } else {
            attendance = await Attendance.create({
                trainerId,
                date: new Date(date),
                status,
                remarks,
                uploadedBy: 'admin',
                isManualEntry: true,
                verificationStatus: 'approved',
                verifiedAt: new Date(),
                collegeId: null // Explicitly null for general attendance
            });
        }

        res.json({
            success: true,
            message: 'Attendance marked successfully',
            data: attendance
        });
    } catch (error) {
        console.error('Error marking daily attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark attendance',
            error: error.message
        });
    }
});

// Get attendance by college
router.get('/college/:collegeId', async (req, res) => {
    try {
        const attendance = await Attendance.find({ collegeId: req.params.collegeId })
            .populate('trainerId')
            .populate('scheduleId')
            .populate('verifiedBy', 'name')
            .sort({ date: -1 });

        res.json({
            success: true,
            data: attendance
        });
    } catch (error) {
        console.error('Error fetching college attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch attendance',
            error: error.message
        });
    }
});

// Admin uploads/updates attendance (PDF, Image, GeoTag)
router.post('/admin-upload', uploadAttendance, async (req, res) => {
    try {
        const { scheduleId, trainerId, collegeId, latitude, longitude, date } = req.body;



        if (!scheduleId) {
            return res.status(400).json({ success: false, message: 'Schedule ID is required' });
        }

        let attendance = await Attendance.findOne({ scheduleId });

        const attendancePdfUrl = req.files?.attendancePdf ? req.files.attendancePdf[0].path : undefined;
        const studentsPhotoUrl = req.files?.studentsPhoto ? req.files.studentsPhoto[0].path : undefined;

        let checkOutGeoImageUrls = undefined;
        let checkOutGeoImageUrl = undefined;
        if (req.files?.checkOutGeoImage) {
            checkOutGeoImageUrls = req.files.checkOutGeoImage.map(file => file.path);
            checkOutGeoImageUrl = checkOutGeoImageUrls[0];
        }

        if (attendance) {
            // Update existing
            if (attendancePdfUrl) attendance.attendancePdfUrl = attendancePdfUrl;
            if (studentsPhotoUrl) attendance.studentsPhotoUrl = studentsPhotoUrl;
            if (checkOutGeoImageUrls) {
                attendance.checkOutGeoImageUrls = checkOutGeoImageUrls;
                attendance.checkOutGeoImageUrl = checkOutGeoImageUrl;
                // Reset verification status if new images are uploaded
                attendance.geoVerificationStatus = 'pending';
            }
            if (latitude) attendance.latitude = latitude;
            if (longitude) attendance.longitude = longitude;

            // Update statuses if provided
            if (req.body.verificationStatus) {
                attendance.verificationStatus = req.body.verificationStatus;
            }
            if (req.body.geoVerificationStatus) {
                attendance.geoVerificationStatus = req.body.geoVerificationStatus;
                // Sync main status with Geo Tag status
                if (req.body.geoVerificationStatus === 'approved') {
                    attendance.status = 'Present';
                } else if (req.body.geoVerificationStatus === 'rejected') {
                    attendance.status = 'Absent';
                }
            }

            await attendance.save();

        } else {
            // Create new
            if (!trainerId || !collegeId) {
                return res.status(400).json({ success: false, message: 'Trainer ID and College ID are required for new attendance' });
            }

            attendance = await Attendance.create({
                scheduleId,
                trainerId,
                collegeId,
                date: date ? new Date(date) : new Date(),
                attendancePdfUrl,
                studentsPhotoUrl,
                latitude,
                longitude,
                checkOutGeoImageUrl,
                checkOutGeoImageUrls,
                verificationStatus: req.body.verificationStatus || 'pending',
                geoVerificationStatus: req.body.geoVerificationStatus || 'pending',
                status: req.body.geoVerificationStatus === 'approved' ? 'Present' : (req.body.geoVerificationStatus === 'rejected' ? 'Absent' : 'Pending'),
                verifiedBy: req.user ? req.user.id : undefined,
                verifiedAt: (req.body.verificationStatus === 'approved' || req.body.geoVerificationStatus === 'approved') ? new Date() : undefined,
                uploadedBy: 'admin'
            });

        }

        res.json({ success: true, message: 'Attendance uploaded successfully', data: attendance });

    } catch (error) {
        console.error('Error uploading attendance:', error);
        res.status(500).json({ success: false, message: 'Failed to upload attendance', error: error.message });
    }
});

// SPOC Admin verifies attendance (Approve/Reject)
router.put('/:id/verify', async (req, res) => {
    try {
        let { status, comment } = req.body;
        const attendanceId = req.params.id;

        // Normalize status - trim whitespace and convert to lowercase
        if (status) {
            status = status.toString().trim().toLowerCase();
        }

        // Validate status
        if (!status || !['approved', 'rejected', 'pending'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Must be "approved", "rejected", or "pending". Received: "${status}"`,
            });
        }

        // Use findByIdAndUpdate to update directly
        const updateData = {
            verificationStatus: status,
            verificationComment: comment || '',
            approvedBy: req.body.approvedBy || null,
            verifiedAt: new Date()
        };

        const attendance = await Attendance.findByIdAndUpdate(
            attendanceId,
            updateData,
            { new: true, runValidators: true }
        );

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: 'Attendance record not found'
            });
        }

        // Notify via socket
        const io = req.app.get('io');
        if (io) {
            io.emit('attendanceUpdate', {
                type: 'VERIFICATION_UPDATE',
                attendanceId: attendance._id,
                status: attendance.verificationStatus,
                message: `Attendance verification status updated to ${attendance.verificationStatus}`
            });
        }

        res.json({
            success: true,
            message: 'Attendance verification status updated',
            data: attendance
        });
    } catch (error) {
        console.error('Error verifying attendance:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify attendance',
            error: error.message
        });
    }
});

// Verify Geo Tag (SPOC Admin)
router.put('/:id/verify-geo', async (req, res) => {
    try {
        const { status, comment } = req.body;
        const attendanceId = req.params.id;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be approved or rejected'
            });
        }

        // Determine attendance status based on verification
        let attendanceStatus = undefined;
        if (status === 'approved') {
            attendanceStatus = 'Present';
        } else if (status === 'rejected') {
            attendanceStatus = 'Absent';
        }

        const updateData = {
            geoVerificationStatus: status,
            verificationComment: comment || '',
            approvedBy: req.body.approvedBy || null,
            verifiedAt: new Date()
        };

        if (attendanceStatus) {
            updateData.status = attendanceStatus;
        }

        const attendance = await Attendance.findByIdAndUpdate(
            attendanceId,
            updateData,
            { new: true, runValidators: true }
        );

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: 'Attendance record not found'
            });
        }

        res.json({
            success: true,
            message: 'Geo Tag verification status updated',
            data: attendance
        });
    } catch (error) {
        console.error('Error verifying geo tag:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify geo tag',
            error: error.message
        });
    }
});

module.exports = router;
