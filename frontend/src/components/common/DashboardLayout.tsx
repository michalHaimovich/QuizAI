import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, PlusCircle, Search, BarChart2, LogOut } from 'lucide-react';

export const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  // שליפת פרטי המשתמש מהסשן (אם שמרנו קודם בהתחברות)
  const userData = JSON.parse(sessionStorage.getItem('user') || '{}');

  // פונקציית התנתקות
  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir="rtl">
      {/* --- Navbar עליון --- */}
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* כפתור פתיחת תפריט צד */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition"
            >
              <Menu size={24} />
            </button>
            <span className="font-bold text-xl text-blue-600">QuizAI</span>
          </div>

          {/* תפריט ניווט מהיר למסכים גדולים (אופציונלי) */}
          <div className="hidden md:flex gap-6 items-center">
            <Link to="/dashboard/create" className="text-gray-600 hover:text-blue-600 flex items-center gap-1 font-medium"><PlusCircle size={18}/> יצירת מבחן</Link>
            <Link to="/dashboard/search" className="text-gray-600 hover:text-blue-600 flex items-center gap-1 font-medium"><Search size={18}/> חיפוש מבחנים</Link>
            <Link to="/dashboard/profile" className="text-gray-600 hover:text-blue-600 flex items-center gap-1 font-medium"><BarChart2 size={18}/> מעקב אישי</Link>
          </div>
        </div>
      </nav>

      {/* --- תפריט צד (Sidebar) --- */}
      {/* רקע כהה כשפתוח */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={`fixed top-0 right-0 h-full w-72 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* כפתור סגירה */}
        <button 
          onClick={() => setIsSidebarOpen(false)}
          className="absolute top-4 left-4 p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition"
        >
          <X size={24} />
        </button>

        {/* אזור הפרופיל העליון בתפריט */}
        <div className="p-6 border-b border-gray-100 bg-blue-50/50 mt-12">
          <div className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition" onClick={() => { setIsSidebarOpen(false); navigate('/dashboard/profile'); }}>
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xl shadow-inner">
              {userData.name ? userData.name.charAt(0) : <User size={24} />}
            </div>
            <div>
              <h3 className="font-bold text-gray-900">{userData.name || 'משתמש מחובר'}</h3>
              <p className="text-sm text-gray-500 hover:text-blue-600 transition">צפה בפרופיל שלי</p>
            </div>
          </div>
        </div>

        {/* קישורים בתפריט צד */}
        <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-2">
          <Link to="/dashboard/create" onClick={() => setIsSidebarOpen(false)} className="flex items-center gap-3 p-3 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition font-medium">
            <PlusCircle size={20} /> צור מבחן חדש
          </Link>
          <Link to="/dashboard/search" onClick={() => setIsSidebarOpen(false)} className="flex items-center gap-3 p-3 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition font-medium">
            <Search size={20} /> מאגר המבחנים
          </Link>
          <Link to="/dashboard/profile" onClick={() => setIsSidebarOpen(false)} className="flex items-center gap-3 p-3 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition font-medium">
            <BarChart2 size={20} /> הישגים ומעקב
          </Link>
        </div>

        {/* אזור תחתון - התנתקות */}
        <div className="p-4 border-t border-gray-100">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-3 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition font-bold"
          >
            <LogOut size={20} /> התנתקות מהמערכת
          </button>
        </div>
      </div>

      {/* --- תוכן העמוד המשתנה (Children) --- */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        {children}
      </main>
    </div>
  );
};