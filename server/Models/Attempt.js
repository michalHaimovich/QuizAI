const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    quizId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true
    },
    successCount: { // שיניתי את השם שיהיה ברור שזה ספירה (Count)
        type: Number,
        default: 0
    },
    failCount: {
        type: Number,
        default: 0
    },
    skippedCount: {
        type: Number,
        default: 0
    },
    score: { // כדאי להוסיף ציון כללי בין 0 ל-100 שיהיה קל להציג
        type: Number,
        default: 0
    },
    feedback: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Attempt', attemptSchema);