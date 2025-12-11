const express = require('express');
const router = express.Router();
const steelController = require('../controllers/steelController');

// GET all steel products
router.get('/', steelController.list);

// GET a single steel product by ID
router.get('/:id', steelController.get);

module.exports = router;
