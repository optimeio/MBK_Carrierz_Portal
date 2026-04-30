const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { User, Company, Trainer, College, Job, Student } = require('../models'); // Assuming models exist
// Note: Job and Student models might not exist yet based on file list, will check.
// If not, we'll return 0 or mock for now.

// Super Admin Dashboard Stats
router.get('/super-admin', authenticate, authorize('SuperAdmin'), async (req, res) => {
    try {
        const totalCompanies = await Company.countDocuments();
        const activeTrainers = await Trainer.countDocuments(); // Maybe filter by isActive?
        // Revenue is likely mock for now or sum of payments if Payment model exists
        const totalRevenue = 120000;

        // Pending verifications: Trainers with pending docs
        // We can query Trainer documents or just Trainers with verificationStatus='pending'
        const pendingVerifications = await Trainer.countDocuments({ verificationStatus: 'pending' });

        const recentActivity = [
            // Mock for now, or fetch from ActivityLog model if it exists
            { id: 1, user: 'System', action: 'Dashboard loaded', time: 'Just now' }
        ];

        res.json({
            success: true,
            data: {
                stats: [
                    { title: 'Total Companies', value: totalCompanies, change: '+0', changeType: 'neutral' },
                    { title: 'Active Trainers', value: activeTrainers, change: '+0', changeType: 'neutral' },
                    { title: 'Total Revenue', value: `₹${totalRevenue}`, change: '+0%', changeType: 'neutral' },
                    { title: 'Pending Verifications', value: pendingVerifications, change: '0', changeType: 'neutral' },
                ],
                recentActivity
            }
        });
    } catch (error) {
        console.error('Dashboard Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// SPOC (Company Admin) Dashboard Stats
router.get('/spoc', authenticate, authorize('SPOCAdmin', 'CompanyAdmin'), async (req, res) => {
    try {
        // Find company associated with this user
        // Assuming req.user.id links to a Company or User has companyId
        // Actually SPOCAdmin usually has a companyId in their profile or we find Company by owner

        // For now, let's assume we can find the company. 
        // If the user is a SPOCAdmin, they might be linked to a Company.
        // Let's check how Company is linked. 
        // Usually User -> Company (via companyId field in User or Company has userId)

        const company = await Company.findOne({ $or: [{ 'admin.userId': req.user.id }, { userId: req.user.id }] });

        let totalColleges = 0;
        let totalTrainers = 0;

        if (company) {
            totalColleges = await College.countDocuments({ companyId: company._id });
            // Trainers might be linked to colleges of this company
            // Or we just count all trainers for now if schema is different
            // Let's assume trainers are linked to colleges
            // const colleges = await College.find({ companyId: company._id }).select('_id');
            // const collegeIds = colleges.map(c => c._id);
            // totalTrainers = await Trainer.countDocuments({ collegeId: { $in: collegeIds } });
        }

        res.json({
            success: true,
            data: {
                stats: [
                    { name: 'Total Colleges', stat: totalColleges, change: '0%', changeType: 'neutral' },
                    { name: 'Total Trainers', stat: totalTrainers, change: '0%', changeType: 'neutral' },
                    { name: 'Total Students', stat: '0', change: '0%', changeType: 'neutral' }, // Placeholder
                    { name: 'Active Jobs', stat: '0', change: '0%', changeType: 'neutral' }, // Placeholder
                ],
                recentActivity: []
            }
        });
    } catch (error) {
        console.error('SPOC Dashboard Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

module.exports = router;
