const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const trainerRoutes = require('./trainerRoutes');
const collegeRoutes = require('./collegeRoutes');
const attendanceRoutes = require('./attendanceRoutes');
const financialRoutes = require('./financialRoutes');
const salaryRoutes = require('./salaryRoutes');
const scheduleRoutes = require('./scheduleRoutes');
const userRoutes = require('./userRoutes');
const trainerAttendanceRoutes = require('./trainerAttendanceRoutes');
const trainerDocumentRoutes = require('./trainerDocumentRoutes');
const companyRoutes = require('./companyRoutes');
const courseRoutes = require('./courseRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const publicRoutes = require('./publicRoutes');
const cityRoutes = require('./cityRoutes');

router.use('/auth', authRoutes);
router.use('/public', publicRoutes);
router.use('/users', userRoutes);
router.use('/companies', companyRoutes);
router.use('/colleges', collegeRoutes);
router.use('/courses', courseRoutes);
router.use('/trainers', trainerRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/trainer-attendance', trainerAttendanceRoutes);
router.use('/trainer-documents', trainerDocumentRoutes);
router.use('/financials', financialRoutes);
router.use('/salaries', salaryRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/cities', cityRoutes);

module.exports = router;
