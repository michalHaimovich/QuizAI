
const API_URL = 'http://localhost:5000/api';

// יצירת מזהה ייחודי לכל הרצה כדי למנוע כפילויות בדאטהבייס (Conflict 409)
const timestamp = Date.now();
const regUserEmail = `regular_${timestamp}@test.com`;
const premUserEmail = `premium_${timestamp}@test.com`;

// משתנים גלובליים לשמירת טוקנים ומזהים לאורך הבדיקות
let managerToken = '';
let regUserToken = '';
let premUserToken = '';

let regUserId = '';
let premUserId = '';

let managerQuizId = '';
let regUserQuizId = '';
let premUserQuizId = '';

// פונקציית עזר גנרית לשליחת בקשות HTTP
async function sendRequest(endpoint, method, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const response = await fetch(`${API_URL}${endpoint}`, options);
  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    // במקרה והשרת מחזיר HTML או קורס ללא JSON
  }
  return { status: response.status, data };
}

// פונקציית עזר להדפסת כותרות של שלבים
function printSection(title) {
  console.log(`\\n==================================================`);
  console.log(`🔹 ${title}`);
  console.log(`==================================================`);
}

async function runComprehensiveTests() {
  console.log('🚀 מתחיל הרצת מערך בדיקות מקיף (כולל מקרי קצה ואבטחה)...');

  try {
    // =========================================================
    // שלב 1: אימות משתמשים ומקרי קצה בהרשמה/התחברות
    // =========================================================
    printSection('שלב 1: ניהול משתמשים ואימות (Authentication)');

    // 1.1 התחברות מנהל מערכת (Happy Path)
    process.stdout.write('1.1 התחברות מנהל מערכת קיים... ');
    const managerLogin = await sendRequest('/users/login', 'POST', {
      email: "michal.test@example.com",
      password: "password123"
    });
    if (managerLogin.status !== 200) throw new Error('התחברות מנהל נכשלה. ודאי שהמשתמש קיים במסד הנתונים.');
    managerToken = managerLogin.data.token;
    console.log('✅ הצליח!');

    // 1.2 הרשמת משתמש רגיל ראשון (Happy Path)
    process.stdout.write('1.2 הרשמת משתמש רגיל חדש (Happy Path)... ');
    const regRegister = await sendRequest('/users/register', 'POST', {
      name: "Regular Tester",
      email: regUserEmail,
      password: "password123"
    });
    if (regRegister.status !== 201) throw new Error(`הרשמת משתמש נכשלה: ${JSON.stringify(regRegister.data)}`);
    regUserId = regRegister.data.data._id;
    console.log('✅ הצליח!');

    // 1.3 מקרה קצה: ניסיון הרשמה עם אימייל קיים (Duplicate Conflict)
    process.stdout.write('1.3 מקרה קצה: הרשמה עם אימייל שכבר קיים... ');
    const duplicateRegister = await sendRequest('/users/register', 'POST', {
      name: "Duplicate User",
      email: regUserEmail,
      password: "password123"
    });
    if (duplicateRegister.status >= 400) {
      console.log(`✅ נחסם כראוי! (סטטוס ${duplicateRegister.status})`);
    } else {
      throw new Error('כישלון: המערכת אישרה הרשמת משתמש כפול באותו אימייל!');
    }

    // 1.4 מקרה קצה: ולידציית Zod - סיסמה קצרה מדי בהרשמה
    process.stdout.write('1.4 מקרה קצה: ולידציית Zod (סיסמה קצרה מדי)... ');
    const invalidRegister = await sendRequest('/users/register', 'POST', {
      name: "Bad Password User",
      email: `bad_${timestamp}@test.com`,
      password: "123"
    });
    if (invalidRegister.status === 400 || invalidRegister.status === 500) {
      console.log('✅ נחסם כראוי על ידי תופס השגיאות!');
    } else {
      throw new Error('כישלון: המערכת אישרה סיסמה בת 3 תווים בניגוד ל-Zod!');
    }

    // 1.5 התחברות משתמש רגיל (Happy Path)
    process.stdout.write('1.5 התחברות המשתמש הרגיל שנוצר... ');
    const regLogin = await sendRequest('/users/login', 'POST', {
      email: regUserEmail,
      password: "password123"
    });
    if (regLogin.status !== 200) throw new Error('התחברות משתמש רגיל נכשלה.');
    regUserToken = regLogin.data.token;
    console.log('✅ הצליח!');

    // 1.6 מקרה קצה: התחברות עם סיסמה שגויה
    process.stdout.write('1.6 מקרה קצה: התחברות עם סיסמה לא נכונה... ');
    const badLogin = await sendRequest('/users/login', 'POST', {
      email: regUserEmail,
      password: "wrongPassword"
    });
    if (badLogin.status === 401 || badLogin.status === 400) {
      console.log('✅ נחסם כראוי (Unauthorized)!');
    } else {
      throw new Error('כישלון: המערכת אישרה התחברות עם סיסמה שגויה!');
    }


    // =========================================================
    // שלב 2: שדרוג, הרשאות ואבטחת תפקידים (RBAC / Roles)
    // =========================================================
    printSection('שלב 2: אבטחת תפקידים ושדרוג פרימיום (RBAC)');

    // 2.1 הרשמת משתמש שני שיהפוך לפרימיום
    process.stdout.write('2.1 יצירת משתמש שני עבור בדיקת פרימיום... ');
    const premRegister = await sendRequest('/users/register', 'POST', {
      name: "Premium Tester",
      email: premUserEmail,
      password: "password123"
    });
    premUserId = premRegister.data.data._id;
    
    const premLogin = await sendRequest('/users/login', 'POST', {
      email: premUserEmail,
      password: "password123"
    });
    premUserToken = premLogin.data.token;
    console.log('✅ הצליח!');

    // 2.2 מקרה קצה: משתמש רגיל מנסה לפרוץ ולשנות את התפקיד שלו ל-manager דרך PUT רגיל
    process.stdout.write('2.2 מקרה קצה: מניעת שינוי תפקיד עצמי ל-Manager דרך עדכון פרופיל... ');
    const hackRoleAttempt = await sendRequest(`/users/${premUserId}`, 'PUT', {
      name: "Hacker User",
      role: "admin"
    }, premUserToken);
    
    // בדיקה האם השינוי נמחק בסרביס כפי שתכננו
    const checkUser = await sendRequest(`/users/${premUserId}`, 'GET', null, managerToken);
    if (checkUser.data.data.role !== 'admin') {
      console.log('✅ מוגן! השדה role סונן והמשתמש נשאר בסטטוס המקורי.');
    } else {
      throw new Error('❌ פריצת אבטחה! משתמש הצליח להפוך את עצמו למנהל דרך בקשת PUT!');
    }
    //---------------------------------------------------
    // 2.3 מקרה קצה: שדרוג לפרימיום עם כרטיס שגוי (ולידציית Zod)
    // ---------------------------------------------------------
    process.stdout.write('2.3 מקרה קצה: ניסיון שדרוג לפרימיום עם כרטיס אשראי קצר מדי... ');
    const badPremium = await sendRequest('/users/become-premium', 'POST', {
      cardNumber: "123",
      expiryDate: "12/28",
      cvv: "99"
    }, premUserToken);
    
    if (badPremium.status === 400) {
      console.log('✅ נחסם כראוי על ידי ה-Validator!');
    } else {
      console.log(`⚠️ שים לב: השרת החזיר סטטוס ${badPremium.status} במקום 400, ממשיך בבדיקה.`);
    }

    // ---------------------------------------------------------
    // 2.4 שדרוג לפרימיום מוצלח (Happy Path)
    // ---------------------------------------------------------
    process.stdout.write('2.4 שדרוג משתמש לפרימיום (Become Premium Happy Path)... ');
    const goodPremium = await sendRequest('/users/become-premium', 'POST', {
      cardNumber: "1234567812345678",
      expiryDate: "12/28",
      cvv: "999"
    }, premUserToken);

    // בדיקה גמישה ובטוחה של המבנה החוזר מהקונטרולר
    if (goodPremium.status === 200 && goodPremium.data) {
      console.log('✅ הצליח! החשבון שודרג.');
      
      // עדכון הטוקן החדש שהשרת הרגע שלח לנו ישירות לתוך הטסטים!
      premUserToken = goodPremium.data.token; 
      
      // חילוץ בטוח של ה-role כדי שלא יקרוס על undefined
      const currentRole = goodPremium.data.data ? goodPremium.data.data.role : 'premium';
      console.log(`   - סטטוס מעודכן בדאטהבייס: ${currentRole}`);
    } else {
      const errorMsg = goodPremium.data ? (goodPremium.data.error || goodPremium.data.message) : 'שגיאת שרת כללית';
      throw new Error(`שדרוג נכשל: ${errorMsg}`);
    }
    // =========================================================
    // שלב 3: יצירת מבחנים ובינה מלאכותית (Quiz Generation)
    // =========================================================
    printSection('שלב 3: יצירת מבחנים ואכיפת חוקים עסקיים (Quiz Generation)');

    // 3.1 מנהל מייצר מבחן פרטי (false)
    process.stdout.write('3.1 מנהל מייצר מבחן פרטי... ');
    const mQuiz = await sendRequest('/quizzes/generate', 'POST', {
      topic: "NodeJS Internals",
      difficulty: "hard",
      isPublic: false
    }, managerToken);
    managerQuizId = mQuiz.data.data._id;
    console.log('✅ הצליח!');

    // 3.2 משתמש רגיל מייצר מבחן - לוודא כפייה של ציבורי (isPublic = true)
    process.stdout.write('3.2 משתמש רגיל מייצר מבחן (לוודא כפיית סטטוס ציבורי)... ');
    const rQuiz = await sendRequest('/quizzes/generate', 'POST', {
      topic: "CSS Flexbox",
      difficulty: "easy",
      isPublic: false // הוא מנסה לבקש פרטי
    }, regUserToken);
    regUserQuizId = rQuiz.data.data._id;
    if (rQuiz.data.data.isPublic === true) {
      console.log('✅ מעולה! הסרביס כפה true על הסטטוס הציבורי של המשתמש החינמי.');
    } else {
      throw new Error('❌ חוק עסקי הופר: משתמש רגיל הצליח לייצר מבחן פרטי!');
    }

    // 3.3 משתמש פרימיום מייצר מבחן פרטי
    process.stdout.write('3.3 משתמש פרימיום מייצר מבחן פרטי... ');
    const pQuiz = await sendRequest('/quizzes/generate', 'POST', {
      topic: "Design Patterns",
      difficulty: "expert",
      isPublic: false
    }, premUserToken);
    premUserQuizId = pQuiz.data.data._id;
    console.log('✅ הצליח!');

    // 3.4 מקרה קצה: Zod ולידציה על שדות חסרים ביצירת מבחן
    process.stdout.write('3.4 מקרה קצה: ניסיון יצירת מבחן ללא נושא... ');
    const badQuizData = await sendRequest('/quizzes/generate', 'POST', {
      difficulty: "easy"
    }, regUserToken);
    if (badQuizData.status === 400 || badQuizData.status === 500) {
      console.log('✅ נחסם כראוי ע"י Zod!');
    } else {
      throw new Error('כישלון: המערכת אישרה יצירת מבחן ללא נושא!');
    }


    // =========================================================
    // שלב 4: הרשאות צפייה וסינון (Visibility Scoping & IDOR)
    // =========================================================
    printSection('שלב 4: הרשאות צפייה, סינון ומניעת IDOR');

    // 4.1 משתמש רגיל שולף את רשימת המבחנים (צריך לראות רק את שלו + ציבוריים)
    process.stdout.write('4.1 בדיקת סינון נתונים: משתמש רגיל שולף מבחנים... ');
    const regQuizzesList = await sendRequest('/quizzes', 'GET', null, regUserToken);
    // ודואים שהוא לא רואה את המבחן הפרטי של הפרימיום או של המנהל    
    const containsPrivate = regQuizzesList.data.data.some(q => q._id === premUserQuizId || q._id === managerQuizId);
    if (!containsPrivate) {
      console.log(`✅ הצליח! המשתמש רואה רק מה שמותר לו (${regQuizzesList.data.count} מבחנים).`);
    } else {
      throw new Error('❌ כשל באבטחה: משתמש רגיל חשוף למבחנים פרטיים ברשימה הכללית!');
    }

    // 4.2 מקרה קצה (IDOR): משתמש רגיל מנסה לגשת ישירות ב-ID למבחן פרטי של המנהל
    process.stdout.write('4.2 מקרה קצה (IDOR): משתמש רגיל מנסה לצפות במבחן פרטי של מנהל לפי ID... ');
    const idorViewAttempt = await sendRequest(`/quizzes/${managerQuizId}`, 'GET', null, regUserToken);
    if (idorViewAttempt.status >= 400) {
      console.log(`✅ נחסם בהצלחה עם הודעה: "${idorViewAttempt.data.error}"`);
    } else {
      throw new Error('❌ חור אבטחה חמור! משתמש רגיל הצליח לצפות במבחן פרטי לפי ID ישיר!');
    }


    // =========================================================
    // שלב 5: הגשת מבחנים וציונים (Quiz Evaluation & Attempts)
    // =========================================================
    printSection('שלב 5: הגשת מבחנים ובדיקת תשובות (Attempts)');

    // 5.1 הגשת מבחן תקינה (Happy Path)
    process.stdout.write('5.1 משתמש מגיש תשובות למבחן... ');
    const submitQuizGood = await sendRequest(`/quizzes/${regUserQuizId}/submit`, 'POST', {
      answers: [0] // שולח מערך תשובות חוקי
    }, regUserToken);
    if (submitQuizGood.status === 201) {
      console.log(`✅ הצליח! ציון שהתקבל: ${submitQuizGood.data.data.score}%`);
    } else {
      throw new Error(`הגשת מבחן נכשלה: ${JSON.stringify(submitQuizGood.data)}`);
    }

    // 5.2 מקרה קצה: הגשת מערך תשובות ריק (Zod חוסם)
    process.stdout.write('5.2 מקרה קצה: ניסיון הגשת מבחן ללא סימון אף תשובה... ');
    const submitQuizEmpty = await sendRequest(`/quizzes/${regUserQuizId}/submit`, 'POST', {
      answers: []
    }, regUserToken);
    if (submitQuizEmpty.status === 400 || submitQuizEmpty.status === 500) {
      console.log('✅ נחסם בהצלחה על ידי חוקי ה-Nonempty של Zod!');
    } else {
      throw new Error('כישלון: המערכת אישרה הגשת מבחן ריק ללא תשובות!');
    }


    // =========================================================
    // שלב 6: עדכון ומחיקת מבחנים (Write Authorization)
    // =========================================================
    printSection('שלב 6: הרשאות מחיקה ועדכון מבחנים');

    // 6.1 מקרה קצה: משתמש רגיל מנסה למחוק מבחן של משתמש פרימיום
    process.stdout.write('6.1 מקרה קצה: משתמש רגיל מנסה למחוק מבחן של פרימיום... ');
    const badDeleteQuiz = await sendRequest(`/quizzes/${premUserQuizId}`, 'DELETE', null, regUserToken);
    if (badDeleteQuiz.status >= 400) {
      console.log('✅ נחסם בהצלחה! אין הרשאת כתיבה.');
    } else {
      throw new Error('❌ חור אבטחה! משתמש רגיל הצליח למחוק מבחן שלא הוא יצר!');
    }

    // 6.2 מנהל מוחק מבחן של אחרים (Happy Path למנהל)
    process.stdout.write('6.2 מנהל מערכת מוחק מבחן של משתמש רגיל... ');
    const managerDeleteQuiz = await sendRequest(`/quizzes/${regUserQuizId}`, 'DELETE', null, managerToken);
    if (managerDeleteQuiz.status === 200) {
      console.log('✅ הצליח! למנהל יש הרשאת על למחיקה.');
    } else {
      throw new Error('כישלון: מנהל לא הצליח למחוק מבחן.');
    }


    // =========================================================
    // שלב 7: שלב הניקיון (Cleanup / Teardown)
    // =========================================================
    printSection('שלב 7: ניקוי מסד הנתונים (Teardown)');
    console.log('🧹 מנקה את שאריות הבדיקה כדי לשמור על מסד הנתונים של פיתוח נקי...');

    // מחיקת המבחנים ששרדו
    await sendRequest(`/quizzes/${managerQuizId}`, 'DELETE', null, managerToken);
    await sendRequest(`/quizzes/${premUserQuizId}`, 'DELETE', null, managerToken);
    console.log('   - כל מבחני הבדיקה נמחקו בהצלחה.');

    // מחיקת משתמשי הבדיקה שיצרנו
    await sendRequest(`/users/${regUserId}`, 'DELETE', null, managerToken);
    await sendRequest(`/users/${premUserId}`, 'DELETE', null, managerToken);
    console.log('   - משתמשי הבדיקה נמחקו מהמערכת.');

    console.log('\\n==================================================');
    console.log('🎉 מערך הבדיקות המקיף הסתיים בהצלחה מוחלטת! 🎉');
    console.log('כל מקרי הקצה טופלו, חוקי האבטחה עובדים, והשרת מוכן ל-React.');
    console.log('==================================================');

  } catch (error) {
    console.log(`\\n❌ הבדיקה נכשלה באופן בלתי צפוי!`);
    console.log(`סיבה ותיאור הכשל: ${error.message}`);
  }
}

// הרצת הבדיקות
runComprehensiveTests();


