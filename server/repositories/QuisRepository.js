const Quiz = require('../models/Quis');

class QuizRepository {

  async create(quizData) {
    const quiz = new Quiz(quizData);
    return await quiz.save();
  }

  async findById(id) {
    return await Quiz.findById(id).populate('creator', 'name');
  }

  async findQuizzes(filters = {}, page = 1, limit = 10) {
    const skip = (page - 1) * limit; // חישוב כמה רשומות לדלג
    
    const quizzes = await Quiz.find(filters)
      .populate('creator', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
      
    const totalCount = await Quiz.countDocuments(filters);
    
    return { quizzes, totalCount };
  }

  async update(id, updateData) {
    return await Quiz.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }


  async delete(id) {
    return await Quiz.findByIdAndDelete(id);
  }


  async countQuizzes(filters = {}) {
  return await Quiz.countDocuments(filters);
}
}

module.exports = new QuizRepository();