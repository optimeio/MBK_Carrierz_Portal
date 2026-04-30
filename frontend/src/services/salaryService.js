import { api } from './api';

/**
 * Salary Service
 * Handles all salary-related API calls
 */

/**
 * Get all salary records
 */
export const getSalaries = () => api.get('/salary');

/**
 * Get salary records for a specific trainer
 */
export const getTrainerSalaries = (trainerId) => api.get(`/salary/trainer/${trainerId}`);

/**
 * Process salary payment
 */
export const processSalaryPayment = (salaryId) => api.post(`/salary/pay/${salaryId}`);

/**
 * Create a new salary record
 */
export const createSalary = (data) => api.post('/salary', data);

/**
 * Update a salary record
 */
export const updateSalary = (id, data) => api.put(`/salary/${id}`, data);

/**
 * Delete a salary record
 */
export const deleteSalary = (id) => api.delete(`/salary/${id}`);

/**
 * Get salary statistics
 * Note: This endpoint may need to be created on backend
 */
export const getSalaryStats = () => api.get('/salary/stats');

/**
 * Generate payslips for a month
 */
export const generatePayslips = (month, year) => api.post('/salary/generate-payslips', { month, year });
