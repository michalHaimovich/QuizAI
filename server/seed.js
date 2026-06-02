const mongoose = require('mongoose');

// ודאי שהנתיבים האלו תואמים למיקום המודלים שלך בשרת:
const Quiz = require('./Models/Quis');
const Attempt = require('./Models/Attempt');

// 🔴 הדביקי כאן את מחרוזת ההתחברות שלך לענן (אותה אחת שיש לך ב- .env)
const MONGO_URI = "mongodb+srv://michalHaimovich:trbc0684@cluster0.jrgvsec.mongodb.net/smartquiz?retryWrites=true&w=majority";

// הגדרת המשתמשים (ה-IDs שסיפקת)
const u1 = new mongoose.Types.ObjectId("6a1b3f8b7e1727f8ac73c9fc");
const u2 = new mongoose.Types.ObjectId("6a1b411a3cd2831a26b54748");
const u3 = new mongoose.Types.ObjectId("6a06fca70ba9af2db849cc78");

const qIds = [
  new mongoose.Types.ObjectId("660000000000000000000001"), new mongoose.Types.ObjectId("660000000000000000000002"),
  new mongoose.Types.ObjectId("660000000000000000000003"), new mongoose.Types.ObjectId("660000000000000000000004"),
  new mongoose.Types.ObjectId("660000000000000000000005"), new mongoose.Types.ObjectId("660000000000000000000006"),
  new mongoose.Types.ObjectId("660000000000000000000007"), new mongoose.Types.ObjectId("660000000000000000000008"),
  new mongoose.Types.ObjectId("660000000000000000000009"), new mongoose.Types.ObjectId("660000000000000000000010")
];

// יצירת 10 המבחנים
const quizzes = [
  {
    _id: qIds[0], creator: u1, isPublic: true, topic: 'React.js', difficulty: 'normal',
    createdAt: new Date("2026-05-01T10:00:00Z"),
    questions: [
      { questionText: "מה תפקידו של ה-useState?", options: ["ניהול מצב (State)", "שליחת בקשות שרת", "עיצוב CSS", "ניתוב (Routing)"], correctAnswerIndex: 0 },
      { questionText: "איזה הוק מחליף את componentDidMount?", options: ["useRef", "useContext", "useEffect", "useMemo"], correctAnswerIndex: 2 },
      { questionText: "מה זה JSX?", options: ["ספריית צד שרת", "תחביר המשלב JS ו-HTML", "סוג של מסד נתונים", "פונקציה מובנית בדפדפן"], correctAnswerIndex: 1 }
    ]
  },
  {
    _id: qIds[1], creator: u1, isPublic: true, topic: 'MongoDB', difficulty: 'hard',
    createdAt: new Date("2026-05-02T10:00:00Z"),
    questions: [
      { questionText: "מהי פקודת ה-Aggregation המקבילה ל-GROUP BY ב-SQL?", options: ["$match", "$group", "$sort", "$project"], correctAnswerIndex: 1 },
      { questionText: "איך שומרים נתונים במונגו?", options: ["כטבלאות (Tables)", "כמסמכי JSON/BSON", "כקובצי טקסט", "כגרפים"], correctAnswerIndex: 1 },
      { questionText: "מה מטרת ה-Index?", options: ["להגן על הנתונים מפריצה", "לשפר מהירות שאילתות", "למחוק כפילויות", "לגבות את המסד"], correctAnswerIndex: 1 }
    ]
  },
  {
    _id: qIds[2], creator: u2, isPublic: true, topic: 'JavaScript', difficulty: 'easy',
    createdAt: new Date("2026-05-03T10:00:00Z"),
    questions: [
      { questionText: "מה יחזיר הביטוי: typeof []?", options: ["array", "object", "undefined", "string"], correctAnswerIndex: 1 },
      { questionText: "איך מגדירים משתנה שערכו לא ישתנה?", options: ["var", "let", "const", "static"], correctAnswerIndex: 2 },
      { questionText: "מה מטרת הפונקציה map()?", options: ["למצוא איבר בודד", "לסנן מערך", "להחזיר מערך חדש לאחר הפעלת פונקציה על כל איבר", "למחוק את המערך"], correctAnswerIndex: 2 }
    ]
  },
  {
    _id: qIds[3], creator: u2, isPublic: false, topic: 'Node.js', difficulty: 'expert',
    createdAt: new Date("2026-05-04T10:00:00Z"),
    questions: [
      { questionText: "מהו ה-Event Loop?", options: ["מנגנון הטיפול בפעולות אסינכרוניות", "ספריית עזר להצפנה", "לולאת for מובנית", "מסד נתונים פנימי"], correctAnswerIndex: 0 },
      { questionText: "מה זה Express?", options: ["מנוע חיפוש", "ספריית פריימוורק לבניית שרתים ב-Node", "כלי לבדיקות תוכנה", "תחביר חלופי ל-JS"], correctAnswerIndex: 1 },
      { questionText: "איך קוראים קובץ בצורה סינכרונית?", options: ["fs.readFile", "fs.readFileSync", "fs.read", "fs.openSync"], correctAnswerIndex: 1 }
    ]
  },
  {
    _id: qIds[4], creator: u3, isPublic: true, topic: 'Git', difficulty: 'normal',
    createdAt: new Date("2026-05-05T10:00:00Z"),
    questions: [
      { questionText: "איזו פקודה מכינה (stages) קבצים לקומיט?", options: ["git push", "git commit", "git add", "git pull"], correctAnswerIndex: 2 },
      { questionText: "איך יוצרים Branch חדש?", options: ["git branch new_name", "git commit -m", "git push origin", "git init"], correctAnswerIndex: 0 },
      { questionText: "מה ההבדל בין git fetch ל-git pull?", options: ["אין הבדל", "fetch מביא נתונים בלי למזג (merge), ו-pull גם ממזג אותם", "pull עובד רק פעם אחת", "fetch מוחק את התיקייה המקומית"], correctAnswerIndex: 1 }
    ]
  },
  {
    _id: qIds[5], creator: u3, isPublic: true, topic: 'HTML & CSS', difficulty: 'easy',
    createdAt: new Date("2026-05-06T10:00:00Z"),
    questions: [
      { questionText: "איך משנים צבע רקע ב-CSS?", options: ["color", "bg-color", "background-color", "fill"], correctAnswerIndex: 2 },
      { questionText: "איזה תג משמש להדגשת טקסט?", options: ["<i>", "<strong>", "<p>", "<div>"], correctAnswerIndex: 1 },
      { questionText: "מה עושה התכונה display: flex?", options: ["מסתירה את האלמנט", "ממרכזת את הטקסט", "הופכת את המכל לקונטיינר גמיש (Flexbox)", "משנה את הפונט"], correctAnswerIndex: 2 }
    ]
  },
  {
    _id: qIds[6], creator: u1, isPublic: true, topic: 'Python', difficulty: 'normal',
    createdAt: new Date("2026-05-07T10:00:00Z"),
    questions: [
      { questionText: "איך מדפיסים למסך בפייתון?", options: ["echo", "print()", "console.log()", "System.out.print()"], correctAnswerIndex: 1 },
      { questionText: "איזה סוג נתונים הוא (1, 2, 3)?", options: ["List", "Dictionary", "Tuple", "Set"], correctAnswerIndex: 2 },
      { questionText: "איך פותחים פונקציה?", options: ["function myFunc()", "def myFunc():", "void myFunc()", "create myFunc()"], correctAnswerIndex: 1 }
    ]
  },
  {
    _id: qIds[7], creator: u2, isPublic: true, topic: 'Data Structures', difficulty: 'hard',
    createdAt: new Date("2026-05-08T10:00:00Z"),
    questions: [
      { questionText: "מהי סיבוכיות החיפוש ב-Binary Search Tree מאוזן?", options: ["O(1)", "O(n)", "O(log n)", "O(n^2)"], correctAnswerIndex: 2 },
      { questionText: "מה מתאר מבנה מסוג LIFO?", options: ["תור (Queue)", "מחסנית (Stack)", "עץ", "גרף"], correctAnswerIndex: 1 },
      { questionText: "מתי נשתמש ב-Hash Map?", options: ["כשצריך סדר אלפביתי", "כשרוצים חיפוש, הכנסה ומחיקה ב-O(1)", "כשיש לנו נתונים היררכיים", "רק לשמירת סיסמאות"], correctAnswerIndex: 1 }
    ]
  },
  {
    _id: qIds[8], creator: u3, isPublic: true, topic: 'SQL', difficulty: 'normal',
    createdAt: new Date("2026-05-09T10:00:00Z"),
    questions: [
      { questionText: "איזו פקודה שולפת נתונים?", options: ["INSERT", "UPDATE", "DELETE", "SELECT"], correctAnswerIndex: 3 },
      { questionText: "מה עושה JOIN?", options: ["מחבר שתי טבלאות לפי עמודה משותפת", "ממזג שני שרתים", "מנתק משתמשים", "מחשב ממוצע"], correctAnswerIndex: 0 },
      { questionText: "איך נסנן תוצאות?", options: ["ORDER BY", "WHERE", "GROUP BY", "LIMIT"], correctAnswerIndex: 1 }
    ]
  },
  {
    _id: qIds[9], creator: u1, isPublic: true, topic: 'Cyber Security', difficulty: 'expert',
    createdAt: new Date("2026-05-10T10:00:00Z"),
    questions: [
      { questionText: "מהי מתקפת SQL Injection?", options: ["וירוס שמוחק כוננים", "הזרקת קוד זדוני לשאילתת הנתונים", "גניבת סיסמאות פיזית", "הצפת השרת בבקשות"], correctAnswerIndex: 1 },
      { questionText: "מה עושה הצפנת RSA?", options: ["מכווצת קבצים", "משתמשת במפתח ציבורי ופרטי להצפנה", "בודקת אם סיסמה תקינה", "חוסמת פרסומות"], correctAnswerIndex: 1 },
      { questionText: "מה זה XSS?", options: ["פרוטוקול תקשורת", "סוג של מסד נתונים", "הזרקת סקריפטים (Cross-Site Scripting)", "מערכת הפעלה"], correctAnswerIndex: 2 }
    ]
  }
];

// יצירת 50 ניסיונות (Attempts)
const attempts = [];
let attemptDate = new Date("2026-05-01T12:00:00Z");

for (let i = 0; i < 50; i++) {
  const randomUser = Math.random() > 0.4 ? u1 : (Math.random() > 0.5 ? u2 : u3);
  const randomQuiz = quizzes[Math.floor(Math.random() * quizzes.length)];
  const totalQuestions = randomQuiz.questions.length;

  const successCount = Math.floor(Math.random() * (totalQuestions + 1));
  const failCount = Math.floor(Math.random() * (totalQuestions - successCount + 1));
  const skippedCount = totalQuestions - successCount - failCount;
  
  const score = Math.round((successCount / totalQuestions) * 100);

  let feedback = "התחלה טובה, יש מקום לשיפור";
  if (score === 100) feedback = "מעולה! עבודה מושלמת";
  else if (score > 66) feedback = "שליטה טובה מאוד בחומר";
  
  attemptDate.setHours(attemptDate.getHours() + Math.floor(Math.random() * 12) + 12);

  attempts.push({
    userId: randomUser,
    quizId: randomQuiz._id,
    successCount, failCount, skippedCount, score, feedback,
    createdAt: new Date(attemptDate)
  });
}

// הפעלת התהליך
const seedDB = async () => {
  try {
    console.log('מתחבר למונגו בענן...');
    await mongoose.connect(MONGO_URI);
    console.log('חיבור הצליח! מנקה נתונים ישנים...');

    await Quiz.deleteMany({});
    await Attempt.deleteMany({});

    console.log('מייצר מבחנים (Quizzes)...');
    await Quiz.insertMany(quizzes);
    console.log('✅ 10 Quizzes נוצרו בהצלחה!');

    console.log('מייצר ניסיונות מענה (Attempts)...');
    await Attempt.insertMany(attempts);
    console.log('✅ 50 Attempts נוצרו בהצלחה!');

    console.log('סיימנו! מתנתק מהמסד...');
    mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('שגיאה במהלך היצירה:', error);
    mongoose.disconnect();
    process.exit(1);
  }
};

seedDB();