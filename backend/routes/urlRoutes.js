const express = require('express');
const router = express.Router();
const { shortenUrl, redirectUrl, getMyLinks, getAnalytics, bulkShortenUrls, deleteUrl } = require('../controllers/urlController');
const protect = require('../middleware/authMiddleware');
const shortenLimiter = require('../middleware/rateLimiter');

router.post('/shorten', protect, shortenLimiter, shortenUrl);
router.post('/bulk-shorten', protect, bulkShortenUrls);
router.get('/my-links', protect, getMyLinks);
router.get('/analytics/:shortCode', protect, getAnalytics);
router.delete('/:shortCode', protect, deleteUrl);
router.get('/:shortCode', redirectUrl);

module.exports = router;