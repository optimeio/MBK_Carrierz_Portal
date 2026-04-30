const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    scheduleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Schedule',
        default: null,
    },
    trainerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trainer',
        required: true,
    },
    collegeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'College',
        default: null,
    },
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        default: null,
    },
    dayNumber: {
        type: Number,
        default: null,
    },
    area: {
        type: String,
        default: null, // For SPOC filtering (e.g., "North Zone")
    },
    date: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ['Present', 'Absent', 'Leave', 'Late'],
        default: 'Absent',
    },
    studentsPresent: {
        type: Number,
        default: 0,
    },
    studentsAbsent: {
        type: Number,
        default: 0,
    },
    verificationStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
    },
    geoVerificationStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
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
    verificationComment: {
        type: String,
        default: null,
    },
    approvedBy: {
        type: String,
        default: null,
    },
    // File uploads
    attendancePdfUrl: {
        type: String,
        default: null,
    },
    studentsPhotoUrl: {
        type: String,
        default: null,
    },
    signatureUrl: {
        type: String,
        default: null,
    },
    activityPhotos: {
        type: [String],
        default: [],
    },
    activityVideos: {
        type: [String],
        default: [],
    },
    // Location data
    latitude: {
        type: Number,
        default: null,
    },
    longitude: {
        type: Number,
        default: null,
    },
    locationCapturedAt: {
        type: Date,
        default: null,
    },
    location: {
        type: String,
        default: null,
    },
    // Legacy fields
    imageUrl: {
        type: String,
        default: null,
    },
    checkOutGeoImageUrl: {
        type: String,
        default: null,
    },
    checkOutGeoImageUrls: {
        type: [String],
        default: [],
    },
    uploadedBy: {
        type: String,
        enum: ['trainer', 'admin'],
        default: 'trainer',
    },
    remarks: {
        type: String,
        default: null,
    },
    isManualEntry: {
        type: Boolean,
        default: false,
    },
    checkInTime: {
        type: String,
        default: null,
    },
    checkOutTime: {
        type: String,
        default: null,
    },
}, {
    timestamps: true,
});

const Attendance = mongoose.model('Attendance', attendanceSchema);

module.exports = Attendance;
