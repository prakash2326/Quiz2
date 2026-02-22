function createAuthMiddleware({ userModel, sessionModel, hashToken }) {
    async function getAuthUser(req) {
        const authHeader = req.headers.authorization || '';
        if (!authHeader.startsWith('Bearer ')) {
            return null;
        }

        const token = authHeader.slice(7).trim();
        if (!token) {
            return null;
        }

        const session = await sessionModel.findByTokenHash(hashToken(token));
        if (!session) {
            return null;
        }

        const user = await userModel.findPublicById(session.userId);
        if (!user) {
            return null;
        }

        return { user, tokenHash: session.tokenHash };
    }

    return async function authMiddleware(req, res, next) {
        try {
            const authData = await getAuthUser(req);
            if (!authData) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            req.user = authData.user;
            req.tokenHash = authData.tokenHash;
            return next();
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    };
}

module.exports = createAuthMiddleware;
