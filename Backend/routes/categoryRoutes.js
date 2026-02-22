const express = require('express');

function createCategoryRouter({ allowedCategories }) {
    const router = express.Router();

    router.get('/', (req, res) => {
        return res.json(allowedCategories);
    });

    return router;
}

module.exports = createCategoryRouter;
