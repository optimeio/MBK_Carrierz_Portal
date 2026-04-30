import { api } from './api';

/**
 * Attendance Service
 * Handles all attendance-related API calls
 */

/**
 * Submit attendance with files (NEW WORKFLOW)
 * @param {FormData} formData - Form data with PDF, photos, videos, etc.
 */
export const submitAttendance = (formData) => {
    return api.post('/attendance/submit', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};

/**
 * Get pending attendance submissions for SPOC verification
 * @param {Object} filters - Optional filters (collegeId, trainerId)
 */
export const getPendingSubmissions = (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/attendance/pending${params ? `?${params}` : ''}`);
};

/**
 * Get all attendance records (for Super Admin)
 * @param {Object} filters - Optional filters
 */
export const getAllAttendance = (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/attendance${params ? `?${params}` : ''}`);
};

/**
 * Get single attendance submission details
 * @param {number} id - Attendance ID
 */
export const getSubmission = (id) => {
    return api.get(`/attendance/${id}`);
};

/**
 * Verify (approve/reject) attendance submission
 * @param {number} id - Attendance ID
 * @param {Object} verificationData - { verificationStatus, verificationComment, verifiedBy }
 */
export const verifySubmission = (id, verificationData) => {
    return api.put(`/attendance/${id}/verify`, verificationData);
};

/**
 * Upload attendance with image and signature (LEGACY - for trainers)
 * @param {FormData} formData - Form data containing image, signature, and attendance details
 */
export const uploadAttendance = (formData) => {
    return api.post('/attendance/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};

/**
 * Manual attendance entry (for Company Admin)
 * @param {Object} data - Attendance data
 * @param {File} imageFile - Optional image file
 */
export const createManualAttendance = (data, imageFile = null) => {
    const formData = new FormData();

    // Append all data fields
    Object.keys(data).forEach(key => {
        if (data[key] !== null && data[key] !== undefined) {
            formData.append(key, data[key]);
        }
    });

    // Append image if provided
    if (imageFile) {
        formData.append('image', imageFile);
    }

    return api.post('/attendance/manual', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};

/**
 * Get attendance records for a trainer
 * @param {number} trainerId - Trainer ID
 * @param {Object} filters - Optional filters (startDate, endDate, collegeId)
 */
export const getTrainerAttendance = (trainerId, filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/attendance/trainer/${trainerId}${params ? `?${params}` : ''}`);
};

/**
 * Get attendance records for a college
 * @param {number} collegeId - College ID
 * @param {Object} filters - Optional filters (date, trainerId)
 */
export const getCollegeAttendance = (collegeId, filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/attendance/college/${collegeId}${params ? `?${params}` : ''}`);
};

/**
 * Get attendance statistics for a trainer
 * @param {number} trainerId - Trainer ID
 * @param {Object} filters - Optional filters (month, year)
 */
export const getAttendanceStats = (trainerId, filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return api.get(`/attendance/stats/${trainerId}${params ? `?${params}` : ''}`);
};

/**
 * Update attendance record
 * @param {number} id - Attendance ID
 * @param {Object} data - Update data (checkOutTime, status, remarks)
 */
export const updateAttendance = (id, data) => {
    return api.put(`/attendance/${id}`, data);
};
