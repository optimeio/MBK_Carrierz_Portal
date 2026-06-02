const express = require('express');
const router = express.Router();
const { Schedule, Trainer, College, Company, Course, User } = require('../models');

// @route   POST /api/schedules/create
// @desc    Create a single schedule
// @access  SPOC Admin
router.post('/create', async (req, res) => {
    try {
        const {
            trainerId,
            companyId,
            courseId,
            collegeId,
            dayNumber,
            scheduledDate,
            startTime,
            endTime,
            subject,
            createdBy
        } = req.body;

        const schedule = await Schedule.create({
            trainerId,
            companyId,
            courseId,
            collegeId,
            dayNumber,
            scheduledDate,
            startTime,
            endTime,
            subject,
            createdBy,
            status: 'scheduled'
        });

        res.status(201).json({
            success: true,
            message: 'Schedule created successfully',
            data: schedule
        });
    } catch (error) {
        console.error('Error creating schedule:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create schedule',
            error: error.message
        });
    }
});

// @route   POST /api/schedules/bulk-create
// @desc    Create multiple schedules at once
// @access  SPOC Admin
router.post('/bulk-create', async (req, res) => {
    try {
        const { schedules, createdBy } = req.body;

        if (!Array.isArray(schedules) || schedules.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Schedules array is required'
            });
        }

        const createdSchedules = await Schedule.insertMany(
            schedules.map(s => ({ ...s, createdBy, status: 'scheduled' }))
        );

        res.status(201).json({
            success: true,
            message: `${createdSchedules.length} schedules created successfully`,
            data: createdSchedules
        });
    } catch (error) {
        console.error('Error creating bulk schedules:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create schedules',
            error: error.message
        });
    }
});

// @route   GET /api/schedules/trainer/:trainerId
// @desc    Get all schedules for a trainer
// @access  SPOC Admin, Trainer
router.get('/trainer/:trainerId', async (req, res) => {
    try {
        const { trainerId } = req.params;
        const { month, year, status } = req.query;

        let filter = { trainerId };

        if (status) {
            filter.status = status;
        }

        if (month && year) {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 1); // First day of next month
            filter.scheduledDate = {
                $gte: startDate,
                $lt: endDate
            };
        }

        const schedules = await Schedule.find(filter)
            .populate('collegeId', 'id name')
            .populate('companyId', 'id name')
            .populate('courseId', 'id name')
            .populate('trainerId', 'id')
            .sort({ scheduledDate: 1, startTime: 1 });

        // Get attendance status for each schedule
        const { Attendance } = require('../models');
        const schedulesWithAttendance = await Promise.all(schedules.map(async (schedule) => {
            const attendance = await Attendance.findOne({ scheduleId: schedule._id }).sort({ createdAt: -1 });
            return {
                ...schedule.toObject(),
                attendanceStatus: attendance ? attendance.verificationStatus : null,
                geoVerificationStatus: attendance ? attendance.geoVerificationStatus : null
            };
        }));

        res.json({
            success: true,
            count: schedulesWithAttendance.length,
            data: schedulesWithAttendance
        });
    } catch (error) {
        console.error('Error fetching trainer schedules:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch schedules',
            error: error.message
        });
    }
});

// @route   GET /api/schedules/:id
// @desc    Get a single schedule by ID
// @access  SPOC Admin, Trainer
router.get('/:id', async (req, res) => {
    try {
        const schedule = await Schedule.findById(req.params.id)
            .populate('collegeId')
            .populate('companyId')
            .populate('courseId')
            .populate('trainerId')
            .populate('createdBy', 'id name email');

        if (!schedule) {
            return res.status(404).json({
                success: false,
                message: 'Schedule not found'
            });
        }

        res.json({
            success: true,
            data: schedule
        });
    } catch (error) {
        console.error('Error fetching schedule:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch schedule',
            error: error.message
        });
    }
});

const { authenticate, authorize } = require('../middleware/auth');

// @route   PUT /api/schedules/:id/assign
// @desc    Assign Trainer and Date to a Schedule (Day)
// @access  SPOC Admin
router.put('/:id/assign', authenticate, authorize(['SPOCAdmin']), async (req, res) => {
    console.log('Assign route hit for ID:', req.params.id);
    try {
        const { trainerId, scheduledDate, startTime, endTime } = req.body;
        const schedule = await Schedule.findById(req.params.id);

        if (!schedule) {
            return res.status(404).json({ success: false, message: 'Schedule not found' });
        }

        schedule.trainerId = trainerId;
        schedule.scheduledDate = scheduledDate;
        schedule.startTime = startTime || schedule.startTime;
        schedule.endTime = endTime || schedule.endTime;
        schedule.status = 'scheduled';

        const updatedSchedule = await schedule.save();

        res.json({ success: true, message: 'Schedule assigned successfully', data: updatedSchedule });
    } catch (error) {
        console.error('Error assigning schedule:', error);
        res.status(500).json({ success: false, message: 'Error assigning schedule', error: error.message });
    }
});

// @route   PUT /api/schedules/:id
// @desc    Update a schedule
// @access  SPOC Admin
router.put('/:id', async (req, res) => {
    try {
        const schedule = await Schedule.findById(req.params.id);

        if (!schedule) {
            return res.status(404).json({
                success: false,
                message: 'Schedule not found'
            });
        }

        // Explicitly handle fields to ensure updates work correctly
        if (req.body.trainerId !== undefined) schedule.trainerId = req.body.trainerId;
        if (req.body.scheduledDate !== undefined) schedule.scheduledDate = req.body.scheduledDate;
        if (req.body.startTime !== undefined) schedule.startTime = req.body.startTime;
        if (req.body.endTime !== undefined) schedule.endTime = req.body.endTime;
        if (req.body.status !== undefined) schedule.status = req.body.status;
        if (req.body.subject !== undefined) schedule.subject = req.body.subject;

        // Fallback for other fields
        Object.assign(schedule, req.body);
        const updatedSchedule = await schedule.save();

        res.json({
            success: true,
            message: 'Schedule updated successfully',
            data: updatedSchedule
        });
    } catch (error) {
        console.error('Error updating schedule:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update schedule',
            error: error.message
        });
    }
});

// @route   DELETE /api/schedules/:id
// @desc    Delete a schedule
// @access  SPOC Admin
router.delete('/:id', authenticate, authorize(['SPOCAdmin', 'SuperAdmin']), async (req, res) => {
    console.log('Delete schedule route hit for ID:', req.params.id);
    try {
        const schedule = await Schedule.findById(req.params.id);

        if (!schedule) {
            console.log('Schedule not found for ID:', req.params.id);
            return res.status(404).json({
                success: false,
                message: 'Schedule not found'
            });
        }

        await schedule.deleteOne();
        console.log('Schedule deleted successfully:', req.params.id);

        res.json({
            success: true,
            message: 'Schedule deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting schedule:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete schedule',
            error: error.message
        });
    }
});

// @route   GET /api/schedules/associations
// @desc    Get all companies, courses, and colleges for dropdown associations
// @access  SPOC Admin
router.get('/associations/all', async (req, res) => {
    try {
        const companiesRaw = await Company.find({ isActive: true })
            .select('_id name')
            .sort({ name: 1 });

        const companies = companiesRaw.map(c => ({
            id: c._id,
            name: c.name
        }));

        const coursesRaw = await Course.find({})
            .select('_id title companyId')
            .sort({ title: 1 });

        const courses = coursesRaw.map(c => ({
            id: c._id,
            name: c.title,
            companyId: c.companyId
        }));

        const collegesRaw = await College.find({})
            .select('_id name companyId courseId')
            .sort({ name: 1 });

        const colleges = collegesRaw.map(c => ({
            id: c._id,
            name: c.name,
            companyId: c.companyId,
            courseId: c.courseId
        }));

        res.json({
            success: true,
            data: {
                companies,
                courses,
                colleges
            }
        });
    } catch (error) {
        console.error('Error fetching associations:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch associations',
            error: error.message
        });
    }
});

module.exports = router;
