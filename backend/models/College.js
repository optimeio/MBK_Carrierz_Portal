const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    location: {
        type: String,
        default: null,
    },
    latitude: {
        type: Number,
        default: null,
    },
    longitude: {
        type: Number,
        default: null,
    },
    city: {
        type: String,
        default: null,
    },
    zone: {
        type: String,
        default: null,
    },
    principalName: {
        type: String,
        default: null,
    },
    phone: {
        type: String,
        default: null,
    },
    email: {
        type: String,
        default: null,
    },
    website: {
        type: String,
        default: null,
    },
    contactInfo: {
        type: String,
        default: null,
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
    },
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        default: null,
    },
    // Many-to-many with Trainer - store as array of references
    trainers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trainer',
    }],
}, {
    timestamps: true,
});

const College = mongoose.model('College', collegeSchema);

module.exports = College;
