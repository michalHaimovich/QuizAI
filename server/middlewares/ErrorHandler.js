// src/middleware/errorHandler.js
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  // 1. Log the error for the developer (you can see this in your terminal)
  logger.error(`🚨 [ERROR]: ${err.message}`);
  logger.error(err.stack); // Shows exactly which line caused the crash

  // Set default values for an unhandled server crash
  let statusCode = 500;
  let message = err.message || 'Internal Server Error';
  let errors = null; // Used for detailed validation lists

  // ==========================================
  // ERROR CLASSIFICATION (The Triage)
  // ==========================================

  // 1. Zod Validation Errors
  // If the user sent bad data (e.g., missing email, password too short)
  if (err.name === 'ZodError') {
    // לוקחים את מערך השגיאות מאיפה שהוא לא נמצא, ואם שניהם ריקים - ניקח מערך ריק כדי למנוע קריסה
    const validationErrors = err.errors || err.issues || [];
    
    // רצים עם map רק על מערך בטוח
    const errorMessages = validationErrors.map(e => e.message).join(', ');
    
    return res.status(400).json({ 
      success: false, 
      error: errorMessages || 'שגיאת ולידציה בנתונים שנשלחו'
    });
  }

  // 2. Mongoose CastError (Bad ID)
  // If a user types `/api/quizzes/123` instead of a real MongoDB ObjectId
  else if (err.name === 'CastError') {
    statusCode = 400;
    message = `מזהה לא תקין: לא ניתן למצוא רשומה עם המזהה ${err.value}`;
  }

  // 3. Mongoose Duplicate Key Error
  // If someone tries to register with an email that already exists
  else if (err.code === 11000) {
    statusCode = 409; // Conflict
    message = 'הנתון שהזנת כבר קיים במערכת (כפילות)';
  }

  // 4. JWT Authentication Errors
  // If someone tries to use an invalid or expired token
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401; // Unauthorized
    message = 'הטוקן לא תקין, נא להתחבר מחדש';
  } 
  else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'פג תוקף החיבור שלך, נא להתחבר מחדש';
  }

  // 5. Custom Business Logic Errors (From our Services)
  // These are the "throw new Error('אין לך הרשאה')" we wrote in the Services.
  // Standard Javascript Errors don't have a specific 'name', but they have our message.
  else if (err.message) {
    statusCode = 400; // Default to Bad Request for business rule violations
    message = err.message;
  }

  // --------------------------------------------------
  // טיפול באירועים עסקיים שדורשים התערבות משתמש
  // --------------------------------------------------
  if (err.message === 'EXISTING_QUIZZES_FOUND') {
    const count = err.details?.count || 0;
    return res.status(409).json({
      success: false,
      code: 'EXISTING_QUIZZES_FOUND',
      count: count,
      message: `כבר קיימים במערכת ${count} מבחנים בנושא זה וברמת קושי זהה. האם תרצה לייצר מבחן חדש או לצפות בקיימים?`
    });
  }

  // ==========================================
  // THE FINAL RESPONSE
  // ==========================================
  
  // Send a perfectly standardized JSON response back to React
  res.status(statusCode).json({
    success: false,
    error: message,
    ...(errors && { details: errors }) // Only attach the 'details' array if it exists
  });
};

module.exports = errorHandler;

