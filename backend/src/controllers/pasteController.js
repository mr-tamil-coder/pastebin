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
            return res.status(400).json({ error: "Content is required and must be a non-empty string" });
        }

        let expiresAt = null;
        if (ttl_seconds) {
             const ttl = parseInt(ttl_seconds);
             if (!Number.isInteger(ttl) || ttl < 1) {
                return res.status(400).json({ error: "ttl_seconds must be an integer >= 1" });
             }
            expiresAt = new Date(Date.now() + ttl * 1000);
        }

        let maxViews = null;
        if (max_views) {
            const views = parseInt(max_views);
            if (!Number.isInteger(views) || views < 1) {
                return res.status(400).json({ error: "max_views must be an integer >= 1" });
            }
            maxViews = views;
        }

        const paste = await Paste.create({
            content,
            expiresAt,
            maxViews
        });

        const frontendUrl = process.env.FRONTEND_URL;
        const url = `${frontendUrl}/p/${paste._id}`;

        res.status(201).json({
            id: paste._id,
            url
        });

    } catch (error) {
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({ error: error.message });
        }
        console.error("❌ Create Paste FAILED:", error);
        console.error("Stack:", error.stack);
        res.status(500).json({ error: "Server Error", details: error.message });
    }
};

// Get a paste
const getPaste = async (req, res) => {
    try {
        const { id } = req.params;
        const now = getCurrentTime(req);

        // Check if ID is a valid ID (Mongoose/NanoID behavior - though findById accepts any string for _id if it was set manually, but we use nanoid)
        // If we were using ObjectId, we'd check validity here. Since we use strings (nanoid), we rely on findById returning null.

        const paste = await Paste.findById(id);

        if (!paste) {
            return res.status(404).json({ error: "Paste not found" });
        }

        // 1. Check Time Expiration
        if (paste.expiresAt && now > new Date(paste.expiresAt)) {
            return res.status(404).json({ error: "Paste expired (time)" });
        }

        // 2. Check View Limit
        if (paste.maxViews !== null && paste.views >= paste.maxViews) {
             return res.status(404).json({ error: "Paste expired (views)" });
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
        // Handle Mongoose CastError (e.g. if we switched to ObjectIds later)
        if (error.name === 'CastError') {
             return res.status(404).json({ error: "Paste not found" });
        }
        console.error("Get Paste Error:", error);
        res.status(500).json({ error: "Server Error" });
    }
};

module.exports = {
    createPaste,
    getPaste
};
