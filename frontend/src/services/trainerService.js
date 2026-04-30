import { api } from './api';

/**
 * Get all trainers
 */
export const getTrainers = (query = '') => api.get(`/trainers${query}`);

/**
 * Create a new trainer
 */
export const createTrainer = (data) => api.post('/trainers', data);

/**
 * Update an existing trainer
 */
export const updateTrainer = (id, data) => api.put(`/trainers/${id}`, data);

/**
 * Delete a trainer (if needed)
 */
/**
 * Delete a trainer (if needed)
 */
export const deleteTrainer = (id) => api.delete(`/trainers/${id}`);

/**
 * Get a single trainer by ID
 */
export const getTrainer = (id, query = '') => api.get(`/trainers/${id}${query}`);

/**
 * Get current trainer profile
 */
export const getTrainerProfile = (query = '') => api.get(`/trainers/profile/me${query}`);

/**
 * Upload a document for a trainer
 * @param {FormData} formData - Contains file, trainerId, documentType
 */
export const uploadDocument = (formData) => api.post('/trainer-documents/upload', formData);

/**
 * Verify or reject a document
 * @param {string} trainerId
 * @param {object} data - { documentType, verified, rejectionReason }
 */
export const verifyDocument = (trainerId, data) => api.put(`/trainers/${trainerId}/verify-document`, data);

/**
 * Upload profile picture
 * @param {FormData} formData 
 */
export const uploadProfilePicture = (formData) => api.post('/trainers/upload-profile-picture', formData);

