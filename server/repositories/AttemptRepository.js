const Attempt = require('../models/Attempt');

class AttemptRepository {
  
  async create(attemptData) {
    const attempt = new Attempt(attemptData);
    return await attempt.save();
  }

  async findById(id) {
    return await Attempt.findById(id)
      .populate('userId', 'name email') 
      .populate('quizId', 'topic difficulty'); 
  }


  async findAttempts(filters = {}) {
    return await Attempt.find(filters)
      .populate('userId', 'name')
      .populate('quizId', 'topic difficulty')
  }

  async delete(id) {
    return await Attempt.findByIdAndDelete(id);
  }
}

module.exports = new AttemptRepository();