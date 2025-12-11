const express = require('express'); const router = express.Router(); const auth = require('../middlewares/authMiddleware'); const c = require('../controllers/orderController');
router.post('/place', auth, c.placeOrder); router.get('/', auth, c.list); router.get('/:id', auth, c.get); router.put('/:id/status', auth, c.updateStatus); module.exports = router;
