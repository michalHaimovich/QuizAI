// src/validators/userValidator.js
const { z } = require('zod');

// סכמה ליצירת משתמש חדש (הרשמה)
const registerUserSchema = z.object({
  name: z.string().min(2, "השם חייב להכיל לפחות 2 תווים"),
  email: z.string().email("כתובת אימייל לא חוקית"),
  password: z.string().min(6, "הסיסמה חייבת להכיל לפחות 6 תווים"),
});

// סכמה להתחברות משתמש קיים (Login)
const loginUserSchema = z.object({
  email: z.string().email("כתובת אימייל לא חוקית"),
  password: z.string().min(1, "שדה סיסמה הוא חובה") // ב-login לא נבדוק אורך, רק שהוזן משהו
});

// סכמה לעדכון משתמש (הכל אופציונלי, כי אולי הוא רוצה לעדכן רק שם)
// סכמה לעדכון רגיל (נשארת ללא שינוי, תומכת בשינוי אופציונלי של תפקיד)
const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(['user', 'premium', 'admin']).optional()
});

// סכמה חדשה עבור שדרוג לפרימיום
const becomePremiumSchema = z.object({
  cardNumber: z.string().min(16).max(16, "מספר כרטיס חייב להכיל 16 ספרות"),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, "תוקף לא תקין, יש להזין בפורמט MM/YY"),
  cvv: z.string().length(3, "CVV חייב להכיל בדיוק 3 ספרות")
});

module.exports = { 
  registerUserSchema, 
  loginUserSchema, 
  updateUserSchema ,
  becomePremiumSchema
};