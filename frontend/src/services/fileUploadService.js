// Utility functions for file handling

/**
 * Create FormData for attendance submission with multiple files
 */
export const createAttendanceFormData = (data) => {
    const formData = new FormData();

    // Add text fields
    if (data.scheduleId) formData.append('scheduleId', data.scheduleId);
    if (data.trainerId) formData.append('trainerId', data.trainerId);
    if (data.collegeId) formData.append('collegeId', data.collegeId);
    if (data.dayNumber) formData.append('dayNumber', data.dayNumber);
    if (data.latitude) formData.append('latitude', data.latitude);
    if (data.longitude) formData.append('longitude', data.longitude);
    if (data.locationCapturedAt) formData.append('locationCapturedAt', data.locationCapturedAt);

    // Add file fields
    if (data.attendancePdf) formData.append('attendancePdf', data.attendancePdf);
    if (data.studentsPhoto) formData.append('studentsPhoto', data.studentsPhoto);
    if (data.signature) formData.append('signature', data.signature);

    // Add multiple activity photos
    if (data.activityPhotos && data.activityPhotos.length > 0) {
        data.activityPhotos.forEach(photo => {
            formData.append('activityPhotos', photo);
        });
    }

    // Add multiple activity videos
    if (data.activityVideos && data.activityVideos.length > 0) {
        data.activityVideos.forEach(video => {
            formData.append('activityVideos', video);
        });
    }

    return formData;
};

/**
 * Validate file size
 */
export const validateFileSize = (file, maxSizeMB = 50) => {
    const maxSize = maxSizeMB * 1024 * 1024; // Convert to bytes
    return file.size <= maxSize;
};

/**
 * Validate file type
 */
export const validateFileType = (file, allowedTypes) => {
    return allowedTypes.some(type => {
        if (type.startsWith('.')) {
            return file.name.toLowerCase().endsWith(type);
        }
        return file.type.includes(type);
    });
};

/**
 * Get file extension
 */
export const getFileExtension = (filename) => {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export default {
    createAttendanceFormData,
    validateFileSize,
    validateFileType,
    getFileExtension,
    formatFileSize
};
