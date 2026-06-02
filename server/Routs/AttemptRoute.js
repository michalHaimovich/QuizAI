// src/routes/attemptRoutes.js
const express = require('express');
const router = express.Router();
const attemptController = require('../controllers/attemptController');
const auth = require('../middlewares/auth')

// GET /api/attempts - שליפת כל הניסיונות (עם אפשרות לסינון, למשל ?userId=123)
router.get('/',auth.requireAuth, attemptController.getAttempts);

// GET /api/attempts/:id - שליפת ניסיון ספציפי (כדי להציג מסך סיכום למשתמש)
router.get('/:id',auth.requireAuth, attemptController.getAttemptById);

module.exports = router;