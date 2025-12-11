const express = require('express'); 
const router = express.Router(); 
const auth = require('../middlewares/authMiddleware'); const c = require('../controllers/deliveryController');
router.post('/assign', auth, c.assign); router.get('/', auth, c.list); router.put('/:id/status', auth, c.update); module.exports = router;
