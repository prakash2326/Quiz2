const express = require('express');

function createQuestionRouter({
    questionModel,
    normalizeCategory,
    validateQuestionPayload,
    sanitizeQuestionPayload,
    authMiddleware,
    ObjectId
}) {
    const router = express.Router();

    router.get('/', async (req, res) => {
        try {
            const questions = await questionModel.findAll();
            return res.json(questions);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    });

    router.get('/category/:category', async (req, res) => {
        try {
            const normalizedCategory = normalizeCategory(req.params.category);
            if (!normalizedCategory) {
                return res.status(400).json({ error: 'Invalid category' });
            }

            const questions = await questionModel.findByCategory(normalizedCategory);
            return res.json(questions);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    });

    router.post('/', authMiddleware, async (req, res) => {
        try {
            const validationError = validateQuestionPayload(req.body);
            if (validationError) {
                return res.status(400).json({ error: validationError });
            }

            const result = await questionModel.createQuestion(sanitizeQuestionPayload(req.body));
            return res.status(201).json(result);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    });

    router.put('/:id', authMiddleware, async (req, res) => {
        try {
            const validationError = validateQuestionPayload(req.body);
            if (validationError) {
                return res.status(400).json({ error: validationError });
            }

            const { id } = req.params;
            const result = await questionModel.updateQuestionById(
                new ObjectId(id),
                sanitizeQuestionPayload(req.body)
            );
            return res.json(result);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    });

    router.delete('/:id', authMiddleware, async (req, res) => {
        try {
            const { id } = req.params;
            const result = await questionModel.deleteQuestionById(new ObjectId(id));
            return res.json(result);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    });

    return router;
}

module.exports = createQuestionRouter;
