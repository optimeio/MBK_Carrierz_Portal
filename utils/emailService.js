const nodemailer = require('nodemailer');

let transporter;

if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    // Production/Real Email Configuration
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });
} else {
    // Development: JSON Transport (logs to console)
    console.log('⚠️ SMTP credentials not found. Using JSON transport for emails (check console/logs).');
    transporter = nodemailer.createTransport({
        jsonTransport: true
    });
}


// Send verification email
const sendVerificationEmail = async (userEmail, userName, verificationToken) => {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5174'}/verify-email/${verificationToken}`;

    const mailOptions = {
        from: process.env.EMAIL_FROM || '"Antigravity System" <noreply@antigravity.com>',
        to: userEmail,
        subject: 'Verify Your Email - Antigravity System',
        html: `
            <h2>Welcome to Antigravity, ${userName}!</h2>
            <p>Thank you for creating an account. Please verify your email address by clicking the link below:</p>
            <p>
                <a href="${verificationUrl}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                    Verify Email Address
                </a>
            </p>
            <p>Or copy and paste this link into your browser:</p>
            <p><a href="${verificationUrl}">${verificationUrl}</a></p>
            <p>This link will expire in 24 hours.</p>
            <p>If you didn't create an account, please ignore this email.</p>
            <hr>
            <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply.</p>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Verification email sent:', info.messageId);

        // For development, log preview URL
        if (process.env.NODE_ENV !== 'production') {
            console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
        }

        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending verification email:', error);
        throw error;
    }
};

// Send password reset email (OTP)
const sendPasswordResetEmail = async (userEmail, userName, otp) => {
    const mailOptions = {
        from: process.env.EMAIL_FROM || '"Antigravity System" <noreply@antigravity.com>',
        to: userEmail,
        subject: 'Password Reset OTP - Antigravity System',
        html: `
            <h2>Password Reset Request</h2>
            <p>Hello ${userName},</p>
            <p>We received a request to reset your password. Use the OTP below to proceed:</p>
            <div style="background-color: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4F46E5;">${otp}</span>
            </div>
            <p><strong>This OTP will expire in 10 minutes.</strong></p>
            <p>If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>
            <hr>
            <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply.</p>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Password reset email sent:', info.messageId);
        console.log('----------------------------------------');
        console.log(`🔐 PASSWORD RESET OTP for ${userEmail}: ${otp}`);
        console.log('----------------------------------------');

        // For development, log preview URL
        if (process.env.NODE_ENV !== 'production') {
            console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
        }

        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error sending password reset email:', error);
        throw error;
    }
};

module.exports = {
    sendVerificationEmail,
    sendPasswordResetEmail
};
