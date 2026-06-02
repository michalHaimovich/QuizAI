import React from 'react';

export const StatsSection: React.FC = () => {
  return (
    <div className="bg-blue-600 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="bg-blue-700/50 p-8 rounded-2xl">
            <div className="text-5xl font-extrabold text-white mb-2">+10,000</div>
            <div className="text-blue-100 text-lg font-medium">מבחנים שנוצרו ע"י בינה מלאכותית</div>
          </div>
          <div className="bg-blue-700/50 p-8 rounded-2xl">
            <div className="text-5xl font-extrabold text-white mb-2">95%</div>
            <div className="text-blue-100 text-lg font-medium">שיפור בציוני הסטודנטים</div>
          </div>
          <div className="bg-blue-700/50 p-8 rounded-2xl">
            <div className="text-5xl font-extrabold text-white mb-2">+1.5M</div>
            <div className="text-blue-100 text-lg font-medium">שאלות שנענו במערכת</div>
          </div>
        </div>
      </div>
    </div>
  );
};