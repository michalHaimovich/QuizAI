import React from 'react';
import { Link } from 'react-router-dom';

export const HeroSection: React.FC = () => {
  return (
    <div className="relative bg-gray-50 pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
          למידה חכמה יותר עם <span className="text-blue-600">מבחנים מבוססי AI</span>
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500 mb-10">
          המערכת המתקדמת ביותר ליצירת שאלוני בחינה אוטומטיים בכל נושא. עקוב אחר ההתקדמות שלך, נתח ביצועים, והעלה את רמת הידע שלך.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/register" className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-bold hover:bg-blue-700 shadow-lg transform transition hover:-translate-y-1">
            התחל עכשיו - חינם
          </Link>
          <a href="#about" className="bg-white text-blue-600 border border-blue-600 px-8 py-4 rounded-lg text-lg font-bold hover:bg-gray-50 transition">
            גלה עוד
          </a>
        </div>
      </div>
    </div>
  );
};