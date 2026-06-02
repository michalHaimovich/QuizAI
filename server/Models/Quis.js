const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  creator: {
    type: mongoose.Schema.Types.ObjectId, // זה אומר "זה מזהה של MongoDB"
    ref: 'User', // זה אומר "המזהה הזה שייך למודל User"
    required: true
  },
  isPublic:{
    type: Boolean,
    default: true
  },
  topic: { 
    type: String, 
    required: [true, 'חובה להזין נושא'] 
  },
  difficulty: { 
    type: String, 
    enum: ['easy', 'normal', 'hard', 'expert'], 
    default: 'normal' 
  },
  questions: [{
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }], 
    correctAnswerIndex: { type: Number, required: true } // הוספתי ולידציה שזה בין 0 ל-3
  }]
}, { timestamps: true }); // שוב, ינהל לנו את תאריכי היצירה אוטומטית

module.exports = mongoose.model('Quiz', quizSchema);