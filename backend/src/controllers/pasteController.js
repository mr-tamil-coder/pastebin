const Paste = require('../models/Paste');

// Helper to get consistent "Current Time" for testing
const getCurrentTime = (req) => {
    const testTime = req.headers['x-test-now-ms'];
    if (process.env.TEST_MODE === '1' && testTime) {
        return new Date(parseInt(testTime));
    }
    return new Date();
};

// Create a new paste
const createPaste = async (req, res) => {
    try {
        const { content, ttl_seconds, max_views } = req.body;

        if (!content || typeof content !== 'string' || content.trim() === '') {
            res.status(400);
            throw new Error("Content is required and must be a non-empty string");
        }

        let expiresAt = null;
        if (ttl_seconds) {
             const ttl = parseInt(ttl_seconds);
             if (!Number.isInteger(ttl) || ttl < 1) {
                res.status(400);
                throw new Error("ttl_seconds must be an integer >= 1");
             }
            expiresAt = new Date(Date.now() + ttl * 1000);
        }

        let maxViews = null;
        if (max_views) {
            const views = parseInt(max_views);
            if (!Number.isInteger(views) || views < 1) {
                res.status(400);
                throw new Error("max_views must be an integer >= 1");
            }
            maxViews = views;
        }

        const paste = await Paste.create({
            content,
            expiresAt,
            maxViews
        });

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const url = `${frontendUrl}/p/${paste._id}`;

        res.status(201).json({
            id: paste._id,
            url
        });

    } catch (error) {
        console.log("Error ",error);
        
        next(error);
    }
};

// Get a paste
const getPaste = async (req, res, next) => {
    try {
        const { id } = req.params;
        const now = getCurrentTime(req);

        // This might throw CastError if ID format is invalid
        const paste = await Paste.findById(id);

        if (!paste) {
            res.status(404);
            throw new Error("Paste not found");
        }

        // 1. Check Time Expiration
        if (paste.expiresAt && now > new Date(paste.expiresAt)) {
            res.status(404);
            throw new Error("Paste expired (time)");
        }

        // 2. Check View Limit
        if (paste.maxViews !== null && paste.views >= paste.maxViews) {
             res.status(404);
             throw new Error("Paste expired (views)");
        }

        // Increment Views
        const updatedPaste = await Paste.findOneAndUpdate(
            { _id: id },
            { $inc: { views: 1 } },
            { new: true }
        );

        let remaining_views = null;
        if (updatedPaste.maxViews !== null) {
            remaining_views = Math.max(0, updatedPaste.maxViews - updatedPaste.views);
        }

        res.json({
            content: updatedPaste.content,
            remaining_views,
            expires_at: updatedPaste.expiresAt
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPaste,
    getPaste
};
