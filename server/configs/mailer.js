import nodemailer from 'nodemailer';

const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
})[character]);

export const sendWelcomeEmail = async ({ name, email }) => {
    const { SMTP_USER, SMTP_PASS } = process.env;

    if (!SMTP_USER || !SMTP_PASS) {
        console.warn('Welcome email skipped: configure SMTP_USER and SMTP_PASS.');
        return;
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS.replace(/\s+/g, ''),
        },
    });

    await transporter.sendMail({
        from: process.env.EMAIL_FROM || `FreshCart <${SMTP_USER}>`,
        to: email,
        subject: 'Welcome to FreshCart!',
        text: `Hi ${name}, welcome to FreshCart! We're glad you're here.`,
        html: `<p>Hi ${escapeHtml(name)},</p><p>Welcome to FreshCart! We're glad you're here.</p>`,
    });
};

export const sendOrderConfirmationEmail = async ({ name, email, order }) => {
    const { SMTP_USER, SMTP_PASS } = process.env;

    if (!SMTP_USER || !SMTP_PASS) {
        console.warn('Order confirmation email skipped: configure SMTP_USER and SMTP_PASS.');
        return;
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS.replace(/\s+/g, ''),
        },
    });

    const orderId = String(order._id);
    const items = order.items.map(({ product, quantity }) => ({
        name: product?.name || 'Product',
        quantity,
    }));
    const itemText = items.map((item) => `${item.name} x ${item.quantity}`).join('\n');
    const itemHtml = items.map((item) => (
        `<li>${escapeHtml(item.name)} x ${escapeHtml(String(item.quantity))}</li>`
    )).join('');

    await transporter.sendMail({
        from: process.env.EMAIL_FROM || `FreshCart <${SMTP_USER}>`,
        to: email,
        subject: `Your FreshCart order ${orderId} is confirmed`,
        text: `Hi ${name},\n\nYour order has been placed successfully.\nOrder: ${orderId}\nItems:\n${itemText}\nTotal: ${order.amount}\nPayment: ${order.paymentType}`,
        html: `<p>Hi ${escapeHtml(name)},</p><p>Your order has been placed successfully.</p><p>Order: ${escapeHtml(orderId)}</p><ul>${itemHtml}</ul><p>Total: ${escapeHtml(String(order.amount))}</p><p>Payment: ${escapeHtml(order.paymentType)}</p>`,
    });
};