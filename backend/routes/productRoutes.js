const express = require('express'); 
const router = express.Router();
const c = require('../controllers/productController');

// Get all products
router.get('/', c.list);

// Get one product by ID
router.get('/:id', c.get);

// Add a product
router.post('/', c.create);

// Delete a product
router.delete('/:id', c.remove);

module.exports = router;
