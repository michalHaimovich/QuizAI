import React, { useEffect, useState } from 'react';
import { Users, Award, CheckCircle, ArrowLeft } from 'lucide-react';
import apiClient from '../../api/axiosClient';

interface AdminOverviewProps {
  setActiveTab: (tab: 'overview' | 'users' | 'quizzes' | 'stats') => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({ setActiveTab }) => {
  const [summary, setSummary] = useState({ totalUsers: 0, totalQuizzes: 0, totalAttempts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        const [usersRes, quizzesRes, attemptsRes] = await Promise.all([
          apiClient.get('/users'),
          apiClient.get('/quizzes'),
          apiClient.get('/attempts')
        ]);
        
        setSummary({
          totalUsers: usersRes.data.data?.length || 0,
          totalQuizzes: quizzesRes.data.data?.length || 0,
          totalAttempts: attemptsRes.data.data?.length || 0
        });
      } catch (err) {
        console.error('שגיאה בטעינת נתוני מנהל כלליים', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverviewData();
  }, []);

  return (
    <div className="space-y-8 text-right">
      {/* ✉️ כרטיס ברכה חגיגי למנהל */}
      <div className="bg-gradient-to-r from-gray-900 via-slate-900 to-slate-950 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden border border-gray-800">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase border border-blue-500/30">מצב מנהל מערכת</span>
          <h2 className="text-3xl font-black">שלום מנהל יקר! 👋</h2>
          <p className="text-gray-300 text-base leading-relaxed font-medium">
            עד כה נתרמו ולקחו חלק במערכת משתמשים רבים אשר ביצעו עשרות הגשות, אתגרו את עצמם ושיפרו את יכולותיהם המקצועיות. באמצעות פאנל הניהול הייעודי החדש שלך, עומדת לרשותך שליטה מלאה על ניטור המשתמשים, בקרה וסינון של מאגר המבחנים הקיים, הפקת גרפים ודו"חות אנליטיים בזמן אמת, ויצירת מבחני מערכת רשמיים מבוססי AI לרווחת הקהילה.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-blue-600/5 rounded-r-full blur-3xl pointer-events-none" />
      </div>

      {/* 🏎️ כרטיסי נתונים מהירים */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div onClick={() => setActiveTab('users')} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-blue-200 hover:shadow-md transition group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shadow-inner"><Users size={24} /></div>
            <div>
              <div className="text-gray-400 text-xs font-bold">משתמשים רשומים</div>
              <div className="text-2xl font-black text-gray-900 mt-0.5">{loading ? '...' : summary.totalUsers}</div>
            </div>
          </div>
          <ArrowLeft size={16} className="text-gray-300 group-hover:text-blue-500 transition-transform group-hover:-translate-x-1" />
        </div>

        <div onClick={() => setActiveTab('quizzes')} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-indigo-200 hover:shadow-md transition group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shadow-inner"><Award size={24} /></div>
            <div>
              <div className="text-gray-400 text-xs font-bold">מבחנים במערכת</div>
              <div className="text-2xl font-black text-gray-900 mt-0.5">{loading ? '...' : summary.totalQuizzes}</div>
            </div>
          </div>
          <ArrowLeft size={16} className="text-gray-300 group-hover:text-indigo-500 transition-transform group-hover:-translate-x-1" />
        </div>

        <div onClick={() => setActiveTab('stats')} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-purple-200 hover:shadow-md transition group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center shadow-inner"><CheckCircle size={24} /></div>
            <div>
              <div className="text-gray-400 text-xs font-bold">ניסיונות מענה והגשות</div>
              <div className="text-2xl font-black text-gray-900 mt-0.5">{loading ? '...' : summary.totalAttempts}</div>
            </div>
          </div>
          <ArrowLeft size={16} className="text-gray-300 group-hover:text-purple-500 transition-transform group-hover:-translate-x-1" />
        </div>
      </div>
    </div>
  );
};