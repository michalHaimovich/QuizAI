// src/routes/quizRoutes.js
const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const auth = require('../middlewares/auth')

// GET /api/quizzes - שליפת מבחנים (עם אפשרות לסינון ב-Query, למשל ?topic=react)
router.get('/',auth.requireAuth, quizController.getQuizzes);

// GET /api/quizzes/:id - שליפת מבחן ספציפי
router.get('/:id',auth.requireAuth, quizController.getQuizById);

// POST /api/quizzes/generate - יצירת מבחן חדש (או שליפה של קיים)
router.post('/generate',auth.requireAuth, quizController.generateQuiz);

// POST /api/quizzes/:id/submit - הגשת מבחן ובדיקת התשובות
router.post('/:id/submit',auth.requireAuth, quizController.submitQuiz);

// DELETE /api/quizzes/:id - מחיקת מבחן
router.delete('/:id',auth.requireAuth, quizController.deleteQuiz);

module.exports = router;