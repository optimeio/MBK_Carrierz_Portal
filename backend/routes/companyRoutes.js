const express = require('express');
const router = express.Router();
const { Company, User } = require('../models');
const { authenticate } = require('../middleware/auth');

// @route   GET /api/companies
// @desc    Get all companies
// @access  Super Admin
router.get('/', authenticate, async (req, res) => {
    try {
        const companies = await Company.find({})
            .sort({ createdAt: -1 });
        res.json(companies);
    } catch (error) {
        console.error('Error fetching companies:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/companies/:id
// @desc    Get company by ID
// @access  Super Admin
router.get('/:id', authenticate, async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) {
            return res.status(404).json({ message: 'Company not found' });
        }
        res.json(company);
    } catch (error) {
        console.error('Error fetching company:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/companies
// @desc    Create a new company
// @access  Super Admin
router.post('/', authenticate, async (req, res) => {
    try {
        const { name, adminName, email, phone, address } = req.body;

        console.log('Creating company with data:', req.body);

        const company = await Company.create({
            name,
            adminName,
            email,
            phone,
            address,
            status: 'Active'
        });

        console.log('Company created:', company);
        res.status(201).json(company);
    } catch (error) {
        console.error('Error creating company:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/companies/:id
// @desc    Update a company
// @access  Super Admin
router.put('/:id', authenticate, async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) {
            return res.status(404).json({ message: 'Company not found' });
        }
        Object.assign(company, req.body);
        await company.save();
        res.json(company);
    } catch (error) {
        console.error('Error updating company:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/companies/:id
// @desc    Delete a company
// @access  Super Admin
router.delete('/:id', authenticate, async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) {
            return res.status(404).json({ message: 'Company not found' });
        }
        await company.deleteOne();
        res.json({ message: 'Company deleted' });
    } catch (error) {
        console.error('Error deleting company:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
