const mongoose = require('mongoose');

const otpAttemptSchema = new mongoose.Schema({
    identifier: {
        type: String,
        required: true,
        index: true
    },
    attempts: {
        type: Number,
        default: 0
    },
    lastAttempt: {
        type: Date,
        default: Date.now
    },
    blockedUntil: {
        type: Date,
        default: null
    },
    requestId: {
        type: String
    }
}, {
    timestamps: true
});

// Auto-delete after 24 hours
otpAttemptSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

// Method to check if identifier is blocked
otpAttemptSchema.methods.isBlocked = function () {
    if (this.blockedUntil && this.blockedUntil > new Date()) {
        return true;
    }
    return false;
};

// Method to increment attempts
otpAttemptSchema.methods.incrementAttempts = function () {
    this.attempts += 1;
    this.lastAttempt = new Date();

    // Block after 5 failed attempts
    if (this.attempts >= 5) {
        this.blockedUntil = new Date(Date.now() + 30 * 60 * 1000); // Block for 30 minutes
    }

    return this.save();
};

// Method to reset attempts on success
otpAttemptSchema.methods.resetAttempts = function () {
    this.attempts = 0;
    this.blockedUntil = null;
    return this.save();
};

module.exports = mongoose.model('OtpAttempt', otpAttemptSchema);
