const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const { randomBytes, scryptSync, timingSafeEqual, createHash } = require('crypto');
const cors = require('cors');
const createAuthRouter = require('./routes/authRoutes');
const createQuestionRouter = require('./routes/questionRoutes');
const createCategoryRouter = require('./routes/categoryRoutes');
const createAuthMiddleware = require('./middleware/authMiddleware');
const createQuestionModel = require('./models/questionModel');
const createUserModel = require('./models/userModel');
const createSessionModel = require('./models/sessionModel');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

const ALLOWED_CATEGORIES = ['AI', 'Data Structure', 'OOPM', 'English', 'Maths'];
const ALLOWED_DIFFICULTIES = ['easy', 'medium', 'hard'];

app.use(cors());
app.use(express.json());

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || 'quizdb';
const client = new MongoClient(uri);

let questionsCollection;
let usersCollection;
let sessionsCollection;
let questionModel;
let userModel;
let sessionModel;

function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
}

function normalizeCategory(category) {
    const input = String(category || '').trim().toLowerCase();
    return ALLOWED_CATEGORIES.find((item) => item.toLowerCase() === input) || null;
}

function validateQuestionPayload(payload) {
    if (!payload || typeof payload !== 'object') {
        return 'Invalid question payload';
    }

    if (!payload.question || !String(payload.question).trim()) {
        return 'Question text is required';
    }

    if (!Array.isArray(payload.options) || payload.options.length !== 4) {
        return 'Exactly 4 options are required';
    }

    const hasEmptyOption = payload.options.some((opt) => !String(opt || '').trim());
    if (hasEmptyOption) {
        return 'Options cannot be empty';
    }

    if (!Number.isInteger(payload.correct) || payload.correct < 0 || payload.correct > 3) {
        return 'Correct option must be a number between 0 and 3';
    }

    const category = normalizeCategory(payload.category);
    if (!category) {
        return `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`;
    }

    if (!ALLOWED_DIFFICULTIES.includes(String(payload.difficulty || '').toLowerCase())) {
        return 'Difficulty must be easy, medium, or hard';
    }

    return null;
}

function sanitizeQuestionPayload(payload) {
    return {
        question: String(payload.question).trim(),
        options: payload.options.map((opt) => String(opt).trim()),
        correct: payload.correct,
        category: normalizeCategory(payload.category),
        difficulty: String(payload.difficulty).toLowerCase()
    };
}

function hashPassword(password, salt = randomBytes(16).toString('hex')) {
    const hash = scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
    const [salt, expectedHash] = String(storedHash || '').split(':');
    if (!salt || !expectedHash) {
        return false;
    }

    const actualHash = scryptSync(password, salt, 64).toString('hex');
    return timingSafeEqual(Buffer.from(actualHash, 'hex'), Buffer.from(expectedHash, 'hex'));
}

function createSessionToken() {
    return randomBytes(32).toString('hex');
}

function hashToken(token) {
    return createHash('sha256').update(token).digest('hex');
}

async function createSession(userId) {
    const token = createSessionToken();
    await sessionModel.createSession({
        userId,
        tokenHash: hashToken(token),
        createdAt: new Date()
    });

    return token;
}

async function connectDB() {
    if (!uri) {
        throw new Error('MONGODB_URI is not set in Backend/.env');
    }

    await client.connect();
    const db = client.db(dbName);

    questionsCollection = db.collection('questions');
    usersCollection = db.collection('users');
    sessionsCollection = db.collection('sessions');

    questionModel = createQuestionModel(questionsCollection);
    userModel = createUserModel(usersCollection);
    sessionModel = createSessionModel(sessionsCollection);
    await userModel.createIndexes();
    await sessionModel.createIndexes();

    console.log(`Connected to MongoDB (${dbName})`);
}

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return res.status(400).json({ error: 'Invalid JSON payload' });
    }
    return next(error);
});

connectDB()
    .then(() => {
        const authMiddleware = createAuthMiddleware({
            userModel,
            sessionModel,
            hashToken
        });

        app.use('/api/categories', createCategoryRouter({ allowedCategories: ALLOWED_CATEGORIES }));
        app.use(
            '/api/auth',
            createAuthRouter({
                userModel,
                sessionModel,
                normalizeEmail,
                hashPassword,
                verifyPassword,
                createSession,
                authMiddleware,
            })
        );
        app.use(
            '/api/questions',
            createQuestionRouter({
                questionModel,
                normalizeCategory,
                validateQuestionPayload,
                sanitizeQuestionPayload,
                authMiddleware,
                ObjectId
            })
        );

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
    })
    .catch((error) => {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    });
