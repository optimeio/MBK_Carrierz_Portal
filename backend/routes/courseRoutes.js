const express = require('express');
const router = express.Router();
const { Course, College } = require('../models');
const { authenticate } = require('../middleware/auth');

// @route   GET /api/courses
// @desc    Get all courses (optionally filtered by companyId)
// @access  Authenticated
router.get('/', authenticate, async (req, res) => {
    try {
        const { companyId } = req.query;
        const filter = {};
        if (companyId) {
            filter.companyId = companyId;
        }

        const courses = await Course.find(filter)
            .sort({ createdAt: -1 });
        res.json(courses);
    } catch (error) {
        console.error('Error fetching courses:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/courses
// @desc    Create a new course
// @access  Super Admin, SPOC Admin
router.post('/', authenticate, async (req, res) => {
    try {
        const { title, companyId, courseHead, description } = req.body;
        const course = await Course.create({
            title,
            companyId,
            courseHead,
            description
        });
        res.status(201).json(course);
    } catch (error) {
        console.error('Error creating course:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/courses/:id
// @desc    Update a course
// @access  Super Admin, SPOC Admin
router.put('/:id', authenticate, async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        Object.assign(course, req.body);
        await course.save();
        res.json(course);
    } catch (error) {
        console.error('Error updating course:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/courses/:id
// @desc    Delete a course
// @access  Super Admin, SPOC Admin
router.delete('/:id', authenticate, async (req, res) => {
    try {
        console.log('Deleting course:', req.params.id);
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        await course.deleteOne();
        console.log('Course deleted successfully');
        res.json({ message: 'Course deleted successfully' });
    } catch (error) {
        console.error('Error deleting course:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
