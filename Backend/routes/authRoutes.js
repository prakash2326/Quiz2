const express = require('express');

function createAuthRouter({
    userModel,
    sessionModel,
    normalizeEmail,
    hashPassword,
    verifyPassword,
    createSession,
    authMiddleware,
}) {
    const router = express.Router();

    router.post('/register', async (req, res) => {
        try {
            const { username, email, password } = req.body;

            if (!username || !email || !password) {
                return res.status(400).json({ error: 'username, email and password are required' });
            }

            if (String(password).length < 6) {
                return res.status(400).json({ error: 'password must be at least 6 characters' });
            }

            const normalizedEmail = normalizeEmail(email);
            const existingUser = await userModel.findByEmail(normalizedEmail);
            if (existingUser) {
                return res.status(409).json({ error: 'email already exists' });
            }

            const userPayload = {
                username: String(username).trim(),
                email: normalizedEmail,
                passwordHash: hashPassword(String(password)),
                createdAt: new Date()
            };
            const result = await userModel.createUser(userPayload);
            const token = await createSession(result.insertedId);

            return res.status(201).json({
                token,
                user: {
                    _id: result.insertedId,
                    username: userPayload.username,
                    email: userPayload.email
                }
            });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    });

    router.post('/login', async (req, res) => {
        try {
            const { username, password } = req.body;
            if (!username || !password) {
                return res.status(400).json({ error: 'username and password are required' });
            }

            const normalizedUsername = String(username).trim();
            const user = await userModel.findByUsername(normalizedUsername);
            if (!user || !verifyPassword(String(password), user.passwordHash)) {
                return res.status(401).json({ error: 'invalid credentials' });
            }

            const token = await createSession(user._id);
            return res.json({
                token,
                user: {
                    _id: user._id,
                    username: user.username,
                    email: user.email
                }
            });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    });

    router.get('/me', authMiddleware, async (req, res) => {
        return res.json({
            user: {
                _id: req.user._id,
                username: req.user.username,
                email: req.user.email
            }
        });
    });

    router.post('/logout', authMiddleware, async (req, res) => {
        try {
            await sessionModel.deleteByTokenHash(req.tokenHash);
            return res.json({ message: 'Logged out successfully' });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    });

    return router;
}

module.exports = createAuthRouter;
