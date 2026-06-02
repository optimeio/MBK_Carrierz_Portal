const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: null,
    },
    duration: {
        type: Number,
        default: null,
        comment: 'Duration in hours or days',
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true,
    },
    // Many-to-many with College - store as array of references
    colleges: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'College',
    }],
}, {
    timestamps: true,
});

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;
