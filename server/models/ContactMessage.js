import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    subject: {
        type: String,
        required: true,
        enum: ['Order support', 'Product question', 'Delivery feedback', 'Other'],
    },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
}, { timestamps: true });

const ContactMessage = mongoose.models.contactMessage || mongoose.model('contactMessage', contactMessageSchema);

export default ContactMessage;
