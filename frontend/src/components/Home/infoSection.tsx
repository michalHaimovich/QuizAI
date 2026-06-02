import React from 'react';

export const InfoSection: React.FC = () => {
  return (
    <div className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* About Area */}
        <div id="about" className="lg:grid lg:grid-cols-2 lg:gap-16 items-center mb-24 cursor-default">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
              איך זה עובד? מתקדמים ללמידה מותאמת אישית
            </h2>
            <p className="text-lg text-gray-600 mb-6 leading-relaxed">
              המערכת שלנו משלבת אלגוריתמים של בינה מלאכותית שמייצרים עבורך מבחנים מדויקים תוך שניות. אתה בוחר את הנושא ואת רמת הקושי, והמערכת דואגת לכל השאר. 
              אין יותר צורך לבזבז שעות בחיפוש חומרי עזר – הכל מרוכז, מנוהל וזמין מכל מקום.
            </p>
            <ul className="space-y-3 text-gray-600 font-medium">
              <li className="flex items-center">✨ יצירת שאלות מקוריות בזמן אמת</li>
              <li className="flex items-center">🎯 שליטה מלאה ברמות הקושי</li>
              <li className="flex items-center">🔒 אפשרות למבחנים ציבוריים ופרטיים</li>
            </ul>
          </div>
     <div className="mt-10 lg:mt-0">
            {/* תמונת מוח מואר טכנולוגי */}
            <img 
              className="rounded-xl drop-shadow-2xl hover:scale-105 transition duration-500 object-cover h-96 w-full" 
              src="https://images.unsplash.com/photo-1674027444485-cec3da58eef4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="מוח דיגיטלי ובינה מלאכותית" 
            />
          </div>
        </div>

      </div>
    </div>
  );
};