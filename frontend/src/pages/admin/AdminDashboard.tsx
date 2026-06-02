import React, { useState } from 'react';
import { LayoutDashboard, Users, BookOpen, BarChart3, ShieldAlert, LogOut } from 'lucide-react';
import { AdminOverview } from '../../components/admin/AdminOverview';
import { AdminUsersTab } from '../../components/admin/AdminUsersTab';
import { AdminQuizzesTab } from '../../components/admin/AdminQuizzesTab';
import { AdminStatsTab } from '../../components/admin/AdminStatsTab';

export const AdminDashboard = () => {
  const [user] = useState(JSON.parse(sessionStorage.getItem('user') || '{}'));
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'quizzes' | 'stats'>('overview');

  // אבטחת גישה בפרונטאנד - רק למי שערך ה-role שלו הוא admin
  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 text-right" dir="rtl">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-red-100 max-w-md text-center space-y-4">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert size={32} />
          </div>
          <h1 className="text-2xl font-black text-gray-900">גישה נדחתה</h1>
          <p className="text-gray-500 text-sm">אין לך הרשאות מנהל לצפייה באזור זה של המערכת.</p>
          <button 
            onClick={() => window.location.href = '/'} 
            className="w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-2.5 rounded-xl text-sm transition"
          >
            חזרה לדף הבית
          </button>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'overview', name: 'לוח בקרה', icon: LayoutDashboard },
    { id: 'users', name: 'ניהול משתמשים', icon: Users },
    { id: 'quizzes', name: 'ניהול מבחנים', icon: BookOpen },
    { id: 'stats', name: 'אנליטיקה וסטטיסטיקות', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row-reverse" dir="rtl">
      
      {/* 🧭 ניווט צדדי ייעודי (Sidebar) למנהל */}
      <aside className="w-full md:w-64 bg-gray-900 text-gray-300 flex flex-col justify-between p-5 border-l border-gray-800 shadow-xl z-20">
        <div className="space-y-8">
          {/* לוגו / כותרת הפאנל */}
          <div className="flex items-center gap-3 border-b border-gray-800 pb-5">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-500/20">
              A
            </div>
            <div>
              <h2 className="text-white font-black text-base tracking-wide">ADMIN PANEL</h2>
              <p className="text-gray-500 text-xs font-bold">ניהול מערכת המבחנים</p>
            </div>
          </div>

          {/* פריטי התפריט */}
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                      : 'hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <Icon size={18} className={isActive ? 'text-white' : 'text-gray-400'} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* פרופיל המנהל בתחתית הניווט */}
        <div className="pt-5 border-t border-gray-800 flex items-center justify-between mt-8 md:mt-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center text-white font-bold text-sm border border-gray-700">
              {user.name?.charAt(0)}
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-white max-w-[110px] truncate">{user.name}</div>
              <div className="text-xs text-gray-500 font-medium">מנהל מערכת</div>
            </div>
          </div>
          <button 
            onClick={() => { sessionStorage.clear(); window.location.href = '/login'; }} 
            className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg transition"
            title="התנתק מהמערכת"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* 📄 אזור התוכן המרכזי */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'overview' && <AdminOverview setActiveTab={setActiveTab} />}
          {activeTab === 'users' && <AdminUsersTab />}
          {activeTab === 'quizzes' && <AdminQuizzesTab />}
          {activeTab === 'stats' && <AdminStatsTab />}
        </div>
      </main>

    </div>
  );
};