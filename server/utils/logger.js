const pino = require('pino');

const logger = pino({
  transport: {
    targets: [
      // מטרה 1: הדפסה יפה לטרמינל (עבור הפיתוח)
      {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname'
        }
      },
      // מטרה 2: שמירה לתוך קובץ (עבור Production)
      {
        target: 'pino/file',
        options: {
          destination: './app.log', // השם והמיקום של הקובץ שיווצר
          mkdir: true               // אם התיקייה לא קיימת, הוא ייצור אותה
        }
      }
    ]
  }
});

module.exports = logger;