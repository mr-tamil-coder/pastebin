const mongoose = require('mongoose');
const { nanoid } = require('nanoid');

const pasteSchema = new mongoose.Schema({
    _id: {
        type: String,
        default: () => nanoid(6) 
    },
    content: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        default: null
    },
    maxViews: {
        type: Number,
        default: null
    },
    views: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Paste', pasteSchema);
