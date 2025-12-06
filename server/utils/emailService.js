const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

/**
 * 
 * @param {string} to 
 * @param {string} subject 
 * @param {string} html 
 */
const sendEmail = async (to, subject, html) => {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
        console.warn('SMTP is not configured. Email not sent:', subject);
        return;
    }

    try {
        const info = await transporter.sendMail({
            from: process.env.SMTP_FROM,
            to,
            subject,
            html,
        });
        console.log(`Email sent: ${info.messageId}`);
        // Для Ethereal можно получить ссылку на просмотр письма в консоли
        if (process.env.SMTP_HOST.includes('ethereal')) {
            console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
        }
    } catch (error) {
        console.error('Error sending email:', error);
    }
};

module.exports = { sendEmail };