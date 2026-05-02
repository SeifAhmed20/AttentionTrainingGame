const express = require('express');
const router = express.Router();
const { saveScore, getDashboard, getGameHistory } = require('../controllers/scoreController');
const { protect } = require('../middleware/authMiddleware');

router.post('/save', protect, saveScore);
router.get('/dashboard', protect, getDashboard);
router.get('/history/:game_id', protect, getGameHistory);

module.exports = router;
