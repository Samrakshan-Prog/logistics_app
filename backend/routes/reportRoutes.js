const express = require('express'); const router = express.Router(); const auth = require('../middlewares/authMiddleware'); const c = require('../controllers/reportController');
router.get('/sales', auth, c.sales); module.exports = router;
