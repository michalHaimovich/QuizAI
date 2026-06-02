const AttemptRepository = require('../repositories/AttemptRepository');
class AttemptService {

  async findAttempts(queryParams = {}, requestingUser) {
    const filters = {};

    if(queryParams.user && requestingUser.role === 'admin')
      filters.userId = queryParams.user;

    if(queryParams.score)
      filters.score = Number(queryParams.score);

    if(queryParams.quizId)
      filters.quizId = queryParams.quizId;

    if (requestingUser.role !== 'admin') {
      filters.userId = requestingUser.id; 
    }
    return await AttemptRepository.findAttempts(filters);
  }

  async getAttemptById(attemptId, requestingUser) {
    const attempt = await AttemptRepository.findById(attemptId);
    
    if (!attempt) {
      throw new Error('ניסיון המבחן לא נמצא במערכת'); 
    }
    if (requestingUser.role !== 'manager' && attempt.userId._id.toString() !== requestingUser.id) {
      throw new Error('אין לך הרשאה לצפות בתוצאות של משתמש אחר'); 
    }

    return attempt;
  }

}

module.exports = new AttemptService();