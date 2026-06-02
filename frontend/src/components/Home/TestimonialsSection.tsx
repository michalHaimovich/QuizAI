import React from 'react';

export const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      quote: "המערכת חסכה לי עשרות שעות של הכנת שאלות תרגול לפני תקופת המבחנים. הבינה המלאכותית פשוט מדויקת להפליא!",
      author: "אמיר כהן",
      role: "סטודנט להנדסת תוכנה"
    },
    {
      quote: "בתור מרצה, הפלטפורמה הזו היא משנה משחק. היכולת להגדיר רמות קושי ספציפיות מאפשרת לי לאתגר את הסטודנטים בצורה הדרגתית.",
      author: "ד״ר שירה לוי",
      role: "מרצה למדעי המחשב"
    },
    {
      quote: "מאז שהתחלתי להשתמש במערכת כדי לתרגל את החומר שבוע לפני המבחן, ממוצע הציונים שלי קפץ ב-15 נקודות.",
      author: "נועה גבאי",
      role: "סטודנטית למערכות מידע"
    }
  ];

  return (
    <div id="testimonials" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-12">מה הסטודנטים אומרים עלינו</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((test, index) => (
            <div key={index} className="bg-gray-50 p-8 rounded-2xl shadow-sm hover:shadow-md transition">
              <div className="text-yellow-400 mb-4 text-xl">★★★★★</div>
              <p className="text-gray-600 italic mb-6">"{test.quote}"</p>
              <div>
                <div className="font-bold text-gray-900">{test.author}</div>
                <div className="text-sm text-blue-600">{test.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};