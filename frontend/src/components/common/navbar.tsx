import React from 'react';
import { Link } from 'react-router-dom';

export const Navbar: React.FC = () => {
  return (
    <nav className="fixed top-0 w-full bg-white shadow-sm z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex-shrink-0 font-bold text-xl text-blue-600">
            QuizAI
          </div>
          
          {/* תוקן: שימוש ב-gap-8 במקום space-x */}
          <div className="hidden md:flex gap-8">
            {/* תוקן: הוספת לוכסן (/) לפני הסולמית */}
            <a href="/#about" className="text-gray-600 hover:text-blue-600 transition font-medium">אודות המערכת</a>
            <a href="/#testimonials" className="text-gray-600 hover:text-blue-600 transition font-medium">ביקורות ותגובות</a>
            <a href="/#data" className="text-gray-600 hover:text-blue-600 transition font-medium">מחקר ונתונים</a>
          </div>
          
          {/* תוקן: שימוש ב-gap-4 במקום space-x */}
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-gray-600 hover:text-blue-600 font-medium px-3 py-2">
              התחברות
            </Link>
            <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition">
              הרשמה חינם
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};