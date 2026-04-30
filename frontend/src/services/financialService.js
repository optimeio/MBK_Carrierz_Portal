import { api } from './api';

/**
 * Financial Records Service
 * Handles all financial-related API calls
 */

/**
 * Get all financial records
 */
export const getFinancialRecords = () => api.get('/financials');

/**
 * Get financial records for a specific trainer
 */
export const getTrainerFinancialRecords = (trainerId) => api.get(`/financials/trainer/${trainerId}`);

/**
 * Create a new financial record (e.g., reimbursement)
 */
export const createFinancialRecord = (data) => api.post('/financials', data);

/**
 * Update a financial record
 */
export const updateFinancialRecord = (id, data) => api.put(`/financials/${id}`, data);

/**
 * Delete a financial record
 */
export const deleteFinancialRecord = (id) => api.delete(`/financials/${id}`);

/**
 * Get financial statistics
 * Note: This endpoint may need to be created on backend
 */
export const getFinancialStats = () => api.get('/financials/stats');
