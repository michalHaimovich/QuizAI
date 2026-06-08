const QuizRepository = require('../repositories/QuisRepository');
const AttemptRepository = require('../repositories/AttemptRepository');
const axios = require('axios');

class QuizService {

  async getFilteredQuizzes(queryParams = {}, requestingUser) {
    const filters = {};

    if (queryParams.topic) filters.topic = { $regex: queryParams.topic, $options: 'i' };
    if (queryParams.difficulty) filters.difficulty = queryParams.difficulty;

    if (requestingUser.role !== 'admin') {
      const mongoose = require('mongoose');

      const userIdStr = requestingUser.id || requestingUser._id;
      const userObjectId = new mongoose.Types.ObjectId(userIdStr);
      
      if (queryParams.creator && queryParams.creator == userObjectId) {
        filters.creator = queryParams.creator;
      }
      else {
        filters.$or = [
          { creator: userObjectId },
          { isPublic: true }
        ];
      }
    }
    if(requestingUser.role === 'admin' && queryParams.creator)
      filters.creator = queryParams.creator;

    const page = parseInt(queryParams.page) || 1;
    const limit = parseInt(queryParams.limit) || 10;

    const { quizzes, totalCount } = await QuizRepository.findQuizzes(filters, page, limit);

    return {
      data: quizzes,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      totalItems: totalCount
    };
  }

  async getQuizById(quizId, requestingUser) {
    const quiz = await QuizRepository.findById(quizId);
    if (!quiz) {
      throw new Error('המבחן המבוקש לא נמצא במערכת');
    }
    const creatorId = quiz.creator._id.toString();

    if (requestingUser.role !== 'admin' && creatorId !== requestingUser.id && !quiz.isPublic) {
      throw new Error('אין לך הרשאה לצפות במבחן זה');
    }

    return quiz;
  }

  async getOrGenerateQuiz(topic, difficulty, forceCreate = false, isPublicRequest, requestingUser) {
    if (requestingUser.role !== 'admin') {
      // Calculate the start of the current calendar month
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      // Count how many quizzes this user has generated since the month started
      const generatedThisMonth = await QuizRepository.countQuizzes({
        creator: requestingUser._id,
        createdAt: { $gte: startOfMonth }
      });

      // Define limits based on tier
      const limit = requestingUser.role === 'premium' ? 200 : 20;

      if (generatedThisMonth >= limit) {
        throw new Error(`הגעת למכסת יצירת המבחנים החודשית שלך (${limit} מבחנים)`);
      }
    }

    // B. CACHE CHECK (Only if forceCreate is false)
    // B. CACHE CHECK (Only if forceCreate is false)
    if (!forceCreate) {
      // מקבלים את האובייקט המלא מהסינון (שכולל את פרטי הדפדוף)
      const existingQuizzesResult = await this.getFilteredQuizzes({ topic, difficulty }, requestingUser);

      const existingCount = existingQuizzesResult.totalItems || 0;

      if (existingCount > 0) {
        // ניצור שגיאה ייעודית שמעבירה נתונים למערכת תפיסת השגיאות
        const conflictError = new Error('EXISTING_QUIZZES_FOUND');
        conflictError.status = 409; // סטטוס של קונפליקט / דורש החלטה
        conflictError.details = { count: existingCount };
        throw conflictError;
      }
    }

    // C. GENERATE VIA AI
    let finalIsPublic;

    if (requestingUser.role === 'user') {
      // כפייה מוחלטת: משתמש רגיל תמיד, אבל תמיד, מייצר מבחן ציבורי
      finalIsPublic = true;
    } else {
      // מנהל או פרימיום יכולים לבחור. אם לא בחרו כלום - ברירת המחדל תהיה פרטי (false)
      finalIsPublic = isPublicRequest !== undefined ? isPublicRequest : false;
    }

    console.log(`🤖 מייצר מבחן... (ציבורי: ${finalIsPublic})`);
    const generatedQuestions = await this._callLLM(topic, difficulty);

    const newQuizData = {
      topic,
      difficulty,
      creator: requestingUser.id,
      questions: generatedQuestions,
      isPublic: finalIsPublic // <--- שומרים את ההחלטה במסד הנתונים
    };

    return await QuizRepository.create(newQuizData);

  }

  // 4. UPDATE: Secure Update
  async updateQuiz(quizId, updateData, requestingUser) {
    const quiz = await this.getQuizById(quizId, requestingUser);

    const creatorId = quiz.creator._id ? quiz.creator._id.toString() : quiz.creator.toString();
    // ENFORCE WRITE AUTHORIZATION: Only the creator or a manager can modify
    if (requestingUser.role !== 'admin' && creatorId !== requestingUser.id) {
      throw new Error('אין לך הרשאה לעדכן מבחן זה');
    }

    return await QuizRepository.update(quizId, updateData);
  }

  // 5. DELETE: Secure Delete
  async deleteQuiz(quizId, requestingUser) {
    const quiz = await this.getQuizById(quizId, requestingUser);

    const creatorId = quiz.creator._id ? quiz.creator._id.toString() : quiz.creator.toString();
    // ENFORCE WRITE AUTHORIZATION: Only the creator or a manager can delete
    if (requestingUser.role !== 'admin' && creatorId !== requestingUser.id) {
      throw new Error('אין לך הרשאה למחוק מבחן זה');
    }

    return await QuizRepository.delete(quizId);
  }

  // 6. SUBMIT & EVALUATE
  async evaluateQuizAndSaveAttempt(quizId, requestingUser, userAnswers) {
    const quiz = await this.getQuizById(quizId, requestingUser);

    let successCount = 0;
    let failCount = 0;
    let skippedCount = 0;

    quiz.questions.forEach((question, index) => {
      const userAnswer = userAnswers[index];
      if (userAnswer === undefined || userAnswer === null) {
        skippedCount++;
      } else if (userAnswer === question.correctAnswerIndex) {
        successCount++;
      } else {
        failCount++;
      }
    });

    const score = Math.round((successCount / quiz.questions.length) * 100);
    let feedback = 'עבודה מצוינת!'; // ברירת מחדל

    try {
      // פנייה לשרת הפייתון החדש לקבלת הפידבק האמיתי מה-AI
      const PYTHON_SERVER_URL = process.env.PYTHON_SERVER_URL || 'http://localhost:8000';
      const aiResponse = await axios.post(`${PYTHON_SERVER_URL}/evaluate_quiz`, {
        topic: quiz.topic,
        difficulty: quiz.difficulty,
        questions: quiz.questions, // מערך השאלות המלא מה-DB
        userAnswers: userAnswers   // מערך התשובות שהמשתמש ענה
      });

      if (aiResponse.data && aiResponse.data.feedback) {
        feedback = aiResponse.data.feedback; // המשוב המדויק מ-Gemini
      }
    } catch (error) {
      console.error('⚠️ לא ניתן היה ליצור פידבק מותאם אישית מה-AI, משתמש בפידבק גנרי:', error.message);
      // fallback למקרה ששרת הפייתון כבוי
      feedback = score >= 80 ? 'עבודה מצוינת! שליטה טובה בחומר.' : 'מומלץ לחזור על הנושאים הפחות ברורים.';
    }

    const attemptData = {
      userId: requestingUser.id,
      quizId: quizId,
      successCount,
      failCount,
      skippedCount,
      score,
      feedback
    };

    return await AttemptRepository.create(attemptData);
  }

  // Mock LLM function
  async _callLLM(topic, difficulty) {
    try {
      // הגדרת כתובת השרת שבו רץ קוד הפייתון שלך (למשל localhost בפורט 8000)
      const PYTHON_SERVER_URL = process.env.PYTHON_SERVER_URL || 'http://localhost:8000';

      const response = await axios.post(`${PYTHON_SERVER_URL}/generate_quiz`, {
        topic: topic,
        difficulty: difficulty,
        num_questions: 5 // כאן ניתן לקבוע דינמית את כמות השאלות שרוצים במבחן
      });

      // שרת הפייתון מחזיר ישירות מערך שאלות במבנה: [{ questionText, options, correctAnswerIndex }]
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      }

      throw new Error('מבנה נתונים לא תקין התקבל משרת ה-AI');
    } catch (error) {
      // במקום להדפיס רק "Status code 500", נחלץ את הודעת השגיאה המדויקת שפייתון שלח
      const errorMessage = error.response && error.response.data
        ? error.response.data.detail
        : error.message;

      console.error('❌ שגיאה משרת ה-AI (Python):', errorMessage);

      return [
        {
          questionText: `שאלה זמנית בנושא ${topic} (שרת ה-AI החזיר שגיאה: ${errorMessage})`,
          options: ['תשובה א', 'תשובה ב', 'תשובה ג', 'תשובה ד'],
          correctAnswerIndex: 0
        }
      ];
    }
  }
}

module.exports = new QuizService();