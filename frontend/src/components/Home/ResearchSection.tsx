import React from 'react';

export const ResearchSection: React.FC = () => {
  return (
    <div id="data" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-gray-900">מבוסס על מדע הלמידה</h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            אנחנו לא מסתמכים רק על טכנולוגיה, אלא על מחקרים אקדמיים מוכחים בפסיכולוגיה קוגניטיבית כדי למקסם את יכולת הזיכרון שלך.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="order-2 md:order-1">
            <img 
              className="rounded-xl shadow-lg mix-blend-multiply" 
              src="https://img.freepik.com/free-vector/data-extraction-concept-illustration_114360-4766.jpg" 
              alt="גרף המייצג מחקר ולמידה" 
            />
          </div>
          <div className="order-1 md:order-2 space-y-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-blue-600 mb-2">שליפה פעילה (Active Recall)</h3>
              <p className="text-gray-600">
                מחקרים מראים שקריאה פסיבית של חומר אינה יעילה. המערכת שלנו מאלצת את המוח "לשלוף" את המידע דרך שאלות אוטומטיות, שיטה המוכחת כמשפרת את הזיכרון ב-70%.
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-blue-600 mb-2">ניתוח נתונים אלגוריתמי</h3>
              <p className="text-gray-600">
                כל מבחן שאתה מבצע נשמר ומנותח. האלגוריתם מזהה את נקודות התורפה שלך ומאפשר לך לייצר מבחני פוקוס במיוחד על הנושאים שבהם אתה מתקשה.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};