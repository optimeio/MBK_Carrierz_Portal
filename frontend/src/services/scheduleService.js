import { api } from './api';

const scheduleService = {
    /**
     * Create a single schedule
     */
    async createSchedule(scheduleData) {
        try {
            return await api.post('/schedules/create', scheduleData);
        } catch (error) {
            console.error('Error creating schedule:', error);
            throw error;
        }
    },

    /**
     * Create multiple schedules at once
     */
    async bulkCreateSchedules(schedules, createdBy) {
        try {
            return await api.post('/schedules/bulk-create', {
                schedules,
                createdBy
            });
        } catch (error) {
            console.error('Error bulk creating schedules:', error);
            throw error;
        }
    },

    /**
     * Get schedules for a specific trainer
     */
    async getTrainerSchedule(trainerId, filters = {}) {
        try {
            const params = new URLSearchParams();
            if (filters.month) params.append('month', filters.month);
            if (filters.year) params.append('year', filters.year);
            if (filters.status) params.append('status', filters.status);

            return await api.get(`/schedules/trainer/${trainerId}?${params.toString()}`);
        } catch (error) {
            console.error('Error fetching trainer schedule:', error);
            throw error;
        }
    },

    /**
     * Get a single schedule by ID
     */
    async getSchedule(id) {
        try {
            return await api.get(`/schedules/${id}`);
        } catch (error) {
            console.error('Error fetching schedule:', error);
            throw error;
        }
    },

    /**
     * Update a schedule
     */
    async updateSchedule(id, updates) {
        try {
            return await api.put(`/schedules/${id}`, updates);
        } catch (error) {
            console.error('Error updating schedule:', error);
            throw error;
        }
    },

    /**
     * Delete a schedule
     */
    async deleteSchedule(id) {
        try {
            return await api.delete(`/schedules/${id}`);
        } catch (error) {
            console.error('Error deleting schedule:', error);
            throw error;
        }
    },

    /**
     * Get all associations (companies, courses, colleges) for dropdowns
     */
    async getAssociations() {
        try {
            return await api.get('/schedules/associations/all');
        } catch (error) {
            console.error('Error fetching associations:', error);
            throw error;
        }
    }
};

export default scheduleService;
