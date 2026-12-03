import ContactMessage from '../models/ContactMessage.js';

const validSubjects = new Set(['Order support', 'Product question', 'Delivery feedback', 'Other']);
const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const submitContactMessage = async (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!name || name.length > 100) {
        return res.status(400).json({ success: false, message: 'Enter your name (up to 100 characters).' });
    }
    if (!validEmail.test(email) || email.length > 254) {
        return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
    }
    if (!validSubjects.has(subject)) {
        return res.status(400).json({ success: false, message: 'Select a valid message topic.' });
    }
    if (!message || message.length > 5000) {
        return res.status(400).json({ success: false, message: 'Enter a message (up to 5000 characters).' });
    }

    try {
        await ContactMessage.create({ name, email, subject, message });
        return res.status(201).json({
            success: true,
            message: 'Your message has been received. Our team will be in touch soon.',
        });
    } catch (error) {
        console.error('Contact message submission failed:', error);
        return res.status(500).json({
            success: false,
            message: 'Unable to send your message right now. Please try again later.',
        });
    }
};
