// src/controllers/quizController.js
const QuizService = require('../Services/QuisService'); // שים לב לאיות פה - עדיף עם z
const { generateQuizSchema, submitQuizSchema } = require('../Validators/QuisValidator');

class QuizController {

  // GET: Fetch quizzes 
  getQuizzes = async (req, res, next) => {
    try {
      // כאן זה מושלם - שלחת את req.user!
      const result = await QuizService.getFilteredQuizzes(req.query, req.user);

      res.status(200).json({ 
        success: true, 
        data: result.data, // 👈 כאן אנחנו שולפים נטו את מערך המבחנים!
        pagination: {      // 👈 ואת מידע העמודים נשים בצד בצורה מסודרת
          currentPage: result.currentPage,
          totalPages: result.totalPages,
          totalItems: result.totalItems
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET: Fetch a single quiz by its ID
  getQuizById = async (req, res, next) => {
    try {
      // 🛠️ תיקון: חובה לשלוח את req.user גם לפה, כדי שהסרביס יבדוק הרשאות!
      const quiz = await QuizService.getQuizById(req.params.id, req.user);
      res.status(200).json({ success: true, data: quiz });
    } catch (error) {
      next(error);
    }
  };

  // POST: Generate a new quiz or fetch an existing one matching the criteria
  generateQuiz = async (req, res, next) => {
    try {
      const validData = generateQuizSchema.parse(req.body);
      
      // 🛠️ תיקון: 5 פרמטרים בדיוק. 4 מהלקוח (validData), והאחרון הוא הסטטוס המזהה של המשתמש מהטוקן
      const quiz = await QuizService.getOrGenerateQuiz(
        validData.topic, 
        validData.difficulty, 
        validData.forceCreate, 
        validData.isPublic,
        req.user // <--- כל האובייקט, שכולל גם את ה-ID וגם את ה-role
      );
      
      res.status(201).json({ success: true, data: quiz });
    } catch (error) {
      next(error);
    }
  };

  // POST: Submit answers for a quiz
  submitQuiz = async (req, res, next) => {
    try {
      const validData = submitQuizSchema.parse(req.body);
      
      // 🛠️ תיקון: שלחתי את req.user במקום req.user.id
      const attempt = await QuizService.evaluateQuizAndSaveAttempt(
        req.params.id, 
        req.user, 
        validData.answers
      );
      
      res.status(201).json({ success: true, data: attempt });
    } catch (error) {
      next(error);
    }
  };

  // DELETE: Delete a quiz
  deleteQuiz = async (req, res, next) => {
    try {
      // 🛠️ תיקון: שלחתי את req.user במקום req.user.id
      await QuizService.deleteQuiz(req.params.id, req.user);
      res.status(200).json({ success: true, message: 'Quiz deleted successfully' });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new QuizController();