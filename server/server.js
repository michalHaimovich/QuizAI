require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middlewares/ErrorHandler');

const userRoutes = require('./Routs/UserRoute');
const quizRoutes = require('./Routs/QuisRoute');
const attemptRoutes = require('./Routs/AttemptRoute');

const app = express();
app.use(cors());
app.use(express.json());


connectDB();

app.use('/api/users', userRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/attempts', attemptRoutes);


app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});