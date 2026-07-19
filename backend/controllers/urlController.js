const { nanoid } = require('nanoid');
const Url = require('../models/Url');
const QRCode = require('qrcode');

// Logic to shorten a URL
const shortenUrl = async (req, res) => {
  try {
    const { originalUrl, customAlias, expiresInDays } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: 'originalUrl is required' });
    }

    // Check if the URL is valid
    try {
      new URL(originalUrl);
    } catch (err) {
      return res.status(400).json({ error: 'Please enter a valid URL (must start with http:// or https://)' });
    }

    let shortCode;

    if (customAlias) {
      const existingUrl = await Url.findOne({ shortCode: customAlias });
      if (existingUrl) {
        return res.status(400).json({ error: 'This custom alias is already taken. Try a different one.' });
      }
      shortCode = customAlias;
    } else {
      shortCode = nanoid(6);
    }

    // Calculate expiry date if provided
    let expiresAt = null;
    if (expiresInDays !== undefined) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + Number(expiresInDays));
    }

    const newUrl = new Url({
      originalUrl,
      shortCode,
      userId: req.userId || null,
      expiresAt
    });

    await newUrl.save();

    const shortUrl = `http://localhost:3000/${shortCode}`;

    // Generate a QR code for the short URL (as a base64 image)
    const qrCodeImage = await QRCode.toDataURL(shortUrl);

    res.status(201).json({
      message: 'URL shortened successfully',
      shortUrl,
      qrCode: qrCodeImage,
      expiresAt: newUrl.expiresAt
    });

  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
};

// Logic to redirect short code to original URL
const redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    // Check if the link has expired
    if (url.expiresAt && new Date() > url.expiresAt) {
      return res.status(410).json({ error: 'This link has expired' });
    }

    url.clicks += 1;
    await url.save();

    res.redirect(url.originalUrl);

  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
};

// Logic to get all links created by the logged-in user
const getMyLinks = async (req, res) => {
  try {
    const links = await Url.find({ userId: req.userId }).sort({ createdAt: -1 });

    res.status(200).json({ links });

  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
};

// Logic to get analytics for a specific link
const getAnalytics = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    // Only allow the owner to see analytics
    if (url.userId && url.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'You are not authorized to view this data' });
    }

    res.status(200).json({
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      clicks: url.clicks,
      createdAt: url.createdAt,
      expiresAt: url.expiresAt
    });

  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
};

// Logic to shorten multiple URLs at once
const bulkShortenUrls = async (req, res) => {
  try {
    const { urls } = req.body;

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({ error: 'Please provide an array of URLs' });
    }

    if (urls.length > 20) {
      return res.status(400).json({ error: 'You can shorten a maximum of 20 URLs at once' });
    }

    const results = [];

    for (const originalUrl of urls) {
      try {
        // Check if the URL is valid
        new URL(originalUrl);

        const shortCode = nanoid(6);

        const newUrl = new Url({
          originalUrl,
          shortCode,
          userId: req.userId || null
        });

        await newUrl.save();

        results.push({
          originalUrl,
          success: true,
          shortUrl: `http://localhost:3000/${shortCode}`
        });

      } catch (err) {
        results.push({
          originalUrl,
          success: false,
          error: 'Invalid URL'
        });
      }
    }

    res.status(201).json({ results });

  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
};

// Logic to delete a link
const deleteUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Only allow the owner to delete their own link
    if (url.userId && url.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'You are not authorized to delete this link' });
    }

    await Url.deleteOne({ shortCode });

    res.status(200).json({ message: 'Link deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: 'Something went wrong', details: error.message });
  }
};

module.exports = { shortenUrl, redirectUrl, getMyLinks, getAnalytics, bulkShortenUrls, deleteUrl };