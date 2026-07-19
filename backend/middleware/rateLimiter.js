const rateLimit = require('express-rate-limit');

// Allow max 10 shorten requests per minute per IP address
const shortenLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { error: 'Too many requests. Please try again in a minute.' },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = shortenLimiter;