import assert from 'node:assert/strict';
import test from 'node:test';
import ContactMessage from '../models/ContactMessage.js';
import { submitContactMessage } from './contactController.js';

const validSubmission = {
    name: 'Taylor Green',
    email: 'Taylor@example.com',
    subject: 'Order support',
    message: 'Please help me with my order.',
};

const createResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

test('stores valid contact submissions and returns a success response', async () => {
    const originalCreate = ContactMessage.create;
    let savedMessage;
    ContactMessage.create = async (message) => {
        savedMessage = message;
        return message;
    };

    try {
        const response = createResponse();
        await submitContactMessage({ body: validSubmission }, response);

        assert.deepEqual(savedMessage, {
            ...validSubmission,
            email: 'taylor@example.com',
        });
        assert.equal(response.statusCode, 201);
        assert.equal(response.body.success, true);
    } finally {
        ContactMessage.create = originalCreate;
    }
});

test('rejects invalid submissions without writing to the database', async () => {
    const originalCreate = ContactMessage.create;
    let wasSaved = false;
    ContactMessage.create = async () => {
        wasSaved = true;
    };

    try {
        const response = createResponse();
        await submitContactMessage({ body: { ...validSubmission, email: 'not-an-email' } }, response);

        assert.equal(response.statusCode, 400);
        assert.equal(response.body.success, false);
        assert.equal(wasSaved, false);
    } finally {
        ContactMessage.create = originalCreate;
    }
});

test('returns an error when the database write fails', async () => {
    const originalCreate = ContactMessage.create;
    const originalConsoleError = console.error;
    ContactMessage.create = async () => {
        throw new Error('Database unavailable');
    };
    console.error = () => {};

    try {
        const response = createResponse();
        await submitContactMessage({ body: validSubmission }, response);

        assert.equal(response.statusCode, 500);
        assert.equal(response.body.success, false);
    } finally {
        ContactMessage.create = originalCreate;
        console.error = originalConsoleError;
    }
});
