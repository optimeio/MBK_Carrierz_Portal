// Import all Mongoose models
const User = require('./User');
const Trainer = require('./Trainer');
const Company = require('./Company');
const College = require('./College');
const Course = require('./Course');
const Schedule = require('./Schedule');
const Attendance = require('./Attendance');
const TrainerAttendance = require('./TrainerAttendance');
const TrainerDocument = require('./TrainerDocument');
const FinancialRecord = require('./FinancialRecord');
const Salary = require('./Salary');

// Export all models
module.exports = {
    User,
    Trainer,
    Company,
    College,
    Course,
    Schedule,
    Attendance,
    TrainerAttendance,
    TrainerDocument,
    FinancialRecord,
    Salary,
    Otp: require('./Otp')
};
