import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Crown, Sparkles, Search, ArrowLeft } from 'lucide-react';
import { DashboardLayout } from '../components/common/DashboardLayout';

export const DashboardPage = () => {
  const { user } = useAuth();
  const firstName = user?.name ? user.name.split(' ')[0] : 'חבר';

  return (
    <DashboardLayout>
      <div className="space-y-12 pb-12">
        
        {/* === חלק עליון: קבלת פנים מרשימה === */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-10 text-white shadow-xl relative overflow-hidden">
          {/* עיגולי רקע עיצוביים */}
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-blue-400 opacity-20 rounded-full blur-2xl"></div>
          
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
              היי {firstName}! מוכן לאתגר הבא? 🚀
            </h1>
            <p className="text-xl text-blue-100 max-w-2xl font-medium">
              לוח הבקרה שלך מרכז את הכל במקום אחד. בחר מה בא לך לעשות עכשיו ותן למערכת שלנו להעיף אותך קדימה.
            </p>
          </div>
        </div>

        {/* === סקשן 1: צור מבחן עכשיו (AI) === */}
        <section className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center gap-12 transition-transform duration-300 hover:shadow-lg">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-700 font-bold text-sm">
              <Sparkles size={18} /> קסם הבינה המלאכותית
            </div>
            <h2 className="text-4xl font-extrabold text-gray-900 leading-tight">
              צור את המבחן שלך עכשיו – במינימום מאמץ!
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed font-medium">
              למה לבזבז שעות על ניסוח שאלות כשאפשר לתת לאלגוריתם לעשות את זה בשבילך? 
              הזן נושא, בחר רמת קושי, ותוך שניות בודדות המערכת שלנו תחולל עבורך מבחן מדויק, מקצועי ומאתגר. 
              <br/><br/>
              שתף את המבחן שלך כ<b>מבחן ציבורי</b>, תרום לקהילה, ותן לכולם להנות מהידע שלך!
            </p>
            <Link 
              to="/dashboard/create" 
              className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-4 px-8 rounded-xl transition duration-300 shadow-md hover:shadow-xl transform hover:-translate-y-1"
            >
              התחל לחולל מבחן <ArrowLeft size={20} />
            </Link>
          </div>
          <div className="flex-1 w-full flex justify-center">
            {/* אילוסטרציה מצוירת של רובוט/AI ומבחן */}
            <img 
              src="https://img.freepik.com/free-vector/chatbot-artificial-intelligence-abstract-concept-illustration_335657-3723.jpg?w=800" 
              alt="איור קריקטורה של בינה מלאכותית" 
              className="w-full max-w-md drop-shadow-2xl hover:scale-105 transition-transform duration-500"
            />
          </div>
        </section>

        {/* === סקשן 2: חפש מבחן (הפוך - תמונה בצד ימין) === */}
        <section className="bg-gradient-to-l from-teal-50 to-emerald-50 rounded-3xl p-8 md:p-12 shadow-sm border border-teal-100 flex flex-col md:flex-row-reverse items-center gap-12 transition-transform duration-300 hover:shadow-lg">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-100 text-teal-800 font-bold text-sm">
              <Search size={18} /> מאגר הקהילה
            </div>
            <h2 className="text-4xl font-extrabold text-gray-900 leading-tight">
              חפש מבחן קיים וחסוך את המאמץ!
            </h2>
            <p className="text-lg text-gray-700 leading-relaxed font-medium">
              אל תמציא את הגלגל מחדש. קהילת המשתמשים שלנו כבר יצרה אלפי מבחנים מבריקים בכל נושא אפשרי – ממדעי המחשב ועד היסטוריה.
              <br/><br/>
              השתמש במנוע החיפוש החכם שלנו, סנן לפי רמות קושי, ומצא את המבחן המושלם שיכין אותך לבחינה הבאה שלך. חסוך זמן יקר ופשוט תתחיל לתרגל.
            </p>
            <Link 
              to="/dashboard/search" 
              className="inline-flex items-center gap-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-lg py-4 px-8 rounded-xl transition duration-300 shadow-md hover:shadow-xl transform hover:-translate-y-1"
            >
              לחיפוש במאגר <ArrowLeft size={20} />
            </Link>
          </div>
          <div className="flex-1 w-full flex justify-center">
            {/* אילוסטרציה מצוירת של חיפוש במאגר */}
            <img 
              src="https://img.freepik.com/free-vector/folder-concept-illustration_114360-3081.jpg?w=800" 
              alt="איור של אדם מחפש בקבצים" 
              className="w-full max-w-md drop-shadow-2xl hover:scale-105 transition-transform duration-500 mix-blend-multiply"
            />
          </div>
        </section>

        {/* === סקשן 3: שדרוג לפרימיום === */}
        <section className="bg-gradient-to-br from-gray-900 to-indigo-900 rounded-3xl p-8 md:p-12 shadow-2xl flex flex-col md:flex-row items-center gap-12 relative overflow-hidden">
          {/* אפקט זהב ברקע */}
          <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-yellow-500 opacity-20 rounded-full blur-3xl transform -translate-y-1/2"></div>
          
          <div className="flex-1 space-y-6 relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/20 text-yellow-400 font-bold text-sm border border-yellow-500/30">
              <Crown size={18} /> מסלול ה-VIP
            </div>
            <h2 className="text-4xl font-extrabold text-white leading-tight">
              שדרג ל-Premium וקבל את כל ההטבות!
            </h2>
            <p className="text-lg text-gray-300 leading-relaxed font-medium">
              לוקח את הלמידה שלך ברצינות? עם מסלול הפרימיום הכל פתוח בפניך:
            </p>
            <ul className="text-gray-300 space-y-3 font-medium">
              <li className="flex items-center gap-2">✅ יצירת מבחנים פרטיים וסודיים (רק אתה רואה אותם!)</li>
              <li className="flex items-center gap-2">✅ מכסה מוגדלת של עד 200 מבחנים בחודש</li>
              <li className="flex items-center gap-2">✅ מערכת אנליטיקה חכמה למעקב אחר ההתקדמות שלך</li>
            </ul>
            <div className="pt-4">
              <Link 
                to="/dashboard/premium" 
                className="inline-flex items-center gap-3 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-gray-900 font-extrabold text-lg py-4 px-8 rounded-xl transition duration-300 shadow-xl transform hover:-translate-y-1"
              >
                שדרג עכשיו <Crown size={20} />
              </Link>
            </div>
          </div>
          <div className="flex-1 w-full flex justify-center relative z-10">
            {/* אילוסטרציה מצוירת של ניצחון/פרימיום */}
            <img 
              src="https://img.freepik.com/free-vector/premium-award-concept-illustration_114360-8451.jpg?w=800" 
              alt="איור מצויר של גביע פרימיום" 
              className="w-full max-w-md drop-shadow-2xl hover:scale-105 transition-transform duration-500"
            />
          </div>
        </section>

      </div>
    </DashboardLayout>
  );
};