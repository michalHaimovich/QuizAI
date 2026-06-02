require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middlewares/ErrorHandler');
// בתוך src/server.js 
const swaggerUi = require('swagger-ui-express');

// במקום swagger.json, נייבא את הקובץ האוטומטי:
const swaggerDocument = require('./swagger-output.json');

// ייבוא הראוטים
const userRoutes = require('./Routs/UserRoute');
const quizRoutes = require('./Routs/QuisRoute');
const attemptRoutes = require('./Routs/AttemptRoute');

const app = express();
app.use(cors());
// Middleware חובה כדי שהשרת ידע לקרוא JSON מה-Body של הבקשות
app.use(express.json());


// חיבור למסד הנתונים
connectDB();

// הגדרת נתיבי הבסיס (Base URLs)
// כל בקשה שמתחילה ב-/api/users תעבור לראוטר של המשתמשים, וכן הלאה
app.use('/api/users', userRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/attempts', attemptRoutes);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(errorHandler);

// הפעלת השרת
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});