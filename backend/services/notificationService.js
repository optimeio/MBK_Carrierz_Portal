const twilio = require('twilio');

// Initialize Twilio client (will be null if credentials not configured)
let client = null;
try {
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        client = twilio(
            process.env.TWILIO_ACCOUNT_SID,
            process.env.TWILIO_AUTH_TOKEN
        );
    }
} catch (error) {
    console.warn('Twilio not configured:', error.message);
}

/**
 * Format schedule information into a readable message
 */
const formatScheduleMessage = (trainerName, collegeName, schedules) => {
    let message = `Hello ${trainerName}!\n\n`;
    message += `You have been assigned to ${collegeName}.\n\n`;
    message += `Your Schedule:\n`;

    schedules.forEach((schedule, index) => {
        message += `${index + 1}. ${schedule.dayOfWeek}: ${schedule.startTime} - ${schedule.endTime}`;
        if (schedule.subject) {
            message += ` (${schedule.subject})`;
        }
        message += `\n`;
    });

    message += `\nPlease confirm your availability.`;
    return message;
};

/**
 * Send SMS message to a phone number
 */
const sendSMS = async (phoneNumber, message) => {
    if (!client) {
        console.warn('Twilio not configured. SMS not sent.');
        return { success: false, error: 'Twilio not configured' };
    }

    try {
        const result = await client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phoneNumber
        });
        console.log(`SMS sent to ${phoneNumber}: ${result.sid}`);
        return { success: true, sid: result.sid };
    } catch (error) {
        console.error(`SMS failed to ${phoneNumber}:`, error.message);
        return { success: false, error: error.message };
    }
};

/**
 * Send WhatsApp message to a phone number
 */
const sendWhatsApp = async (phoneNumber, message) => {
    if (!client) {
        console.warn('Twilio not configured. WhatsApp not sent.');
        return { success: false, error: 'Twilio not configured' };
    }

    try {
        const result = await client.messages.create({
            body: message,
            from: process.env.TWILIO_WHATSAPP_NUMBER || `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`,
            to: `whatsapp:${phoneNumber}`
        });
        console.log(`WhatsApp sent to ${phoneNumber}: ${result.sid}`);
        return { success: true, sid: result.sid };
    } catch (error) {
        console.error(`WhatsApp failed to ${phoneNumber}:`, error.message);
        return { success: false, error: error.message };
    }
};

/**
 * Send schedule notification to trainer via SMS and WhatsApp
 */
const notifyTrainerSchedule = async (trainer, college, schedules) => {
    const message = formatScheduleMessage(trainer.name, college.name, schedules);

    const results = {
        sms: null,
        whatsapp: null
    };

    // Send SMS if phone number is available
    if (trainer.phone) {
        results.sms = await sendSMS(trainer.phone, message);
    } else {
        console.warn(`No phone number for trainer: ${trainer.name}`);
    }

    // Send WhatsApp if phone number is available
    if (trainer.phone) {
        results.whatsapp = await sendWhatsApp(trainer.phone, message);
    }

    return results;
};

module.exports = {
    notifyTrainerSchedule,
    sendSMS,
    sendWhatsApp,
    formatScheduleMessage
};
