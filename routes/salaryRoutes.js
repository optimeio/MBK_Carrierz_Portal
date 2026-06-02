const express = require('express');
const router = express.Router();
const { Salary, Trainer, FinancialRecord } = require('../models');

// Get all salary records
router.get('/', async (req, res) => {
    try {
        const salaries = await Salary.find({})
            .populate({
                path: 'trainerId',
                populate: {
                    path: 'userId'
                }
            })
            .sort({ year: -1, month: -1 });
        res.json(salaries);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching salaries', error: error.message });
    }
});

// Calculate Salary (Mock Logic)
router.post('/calculate', async (req, res) => {
    try {
        const { month, year } = req.body;
        // In a real app, fetch attendance and calculate based on daily rate
        // For now, we'll create mock entries for all trainers
        const trainers = await Trainer.find({});
        const newSalaries = [];

        for (const trainer of trainers) {
            // Check if salary already exists
            const existing = await Salary.findOne({ trainerId: trainer._id, month, year });
            if (!existing) {
                const salary = await Salary.create({
                    trainerId: trainer._id,
                    month,
                    year,
                    workingDays: 22,
                    presentDays: 20, // Mock
                    salaryPerDay: 1000, // Mock
                    totalSalary: 20000, // Mock
                    status: 'Pending'
                });
                newSalaries.push(salary);
            }
        }
        res.json({ message: `Calculated salaries for ${newSalaries.length} trainers`, data: newSalaries });
    } catch (error) {
        res.status(500).json({ message: 'Error calculating salaries', error: error.message });
    }
});

// Process Payment
router.post('/pay/:id', async (req, res) => {
    try {
        const salary = await Salary.findById(req.params.id);
        if (!salary) {
            return res.status(404).json({ message: 'Salary record not found' });
        }
        salary.status = 'Paid';
        await salary.save();

        // Create a corresponding Financial Record
        await FinancialRecord.create({
            trainerId: salary.trainerId,
            type: 'Salary',
            amount: salary.totalSalary,
            status: 'Success',
            description: `Salary for ${salary.month} ${salary.year}`
        });

        res.json({ message: 'Payment processed successfully', salary });
    } catch (error) {
        res.status(500).json({ message: 'Error processing payment', error: error.message });
    }
});

module.exports = router;
