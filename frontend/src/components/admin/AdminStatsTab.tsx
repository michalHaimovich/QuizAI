import React, { useState, useEffect, useMemo } from 'react';
import { Loader2, TrendingUp, Users, CheckCircle2 } from 'lucide-react';
import apiClient from '../../api/axiosClient';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

export const AdminStatsTab = () => {
  const [attempts, setAttempts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAllAttempts = async () => {
      try {
        const response = await apiClient.get('/attempts');
        if (response.data.success) setAttempts(response.data.data);
      } catch (error) {
        console.error('שגיאה בטעינת סטטיסטיקות');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllAttempts();
  }, []);

  const stats = useMemo(() => {
    if (!attempts.length) return null;

    let totalScore = 0;
    const scoresByDate: Record<string, { total: number, count: number }> = {};
    const difficultyCount: Record<string, number> = { easy: 0, normal: 0, hard: 0, expert: 0 };

    attempts.forEach(attempt => {
      totalScore += attempt.score || 0;
      
      // איסוף מגמת ציונים לפי תאריכים
      const dateStr = new Date(attempt.createdAt).toLocaleDateString('he-IL');
      if (!scoresByDate[dateStr]) scoresByDate[dateStr] = { total: 0, count: 0 };
      scoresByDate[dateStr].total += attempt.score || 0;
      scoresByDate[dateStr].count += 1;

      // איסוף שימוש ברמות קושי
      const diff = attempt.quizId?.difficulty || 'normal';
      if (difficultyCount[diff] !== undefined) difficultyCount[diff]++;
    });

    // הכנת נתונים לגרף הקו (ממוצע יומי)
    const trendData = Object.keys(scoresByDate).map(date => ({
      date,
      average: Math.round(scoresByDate[date].total / scoresByDate[date].count),
      attempts: scoresByDate[date].count
    })).slice(-10); // 10 הימים האחרונים

    // הכנת נתונים לגרף העוגה
    const pieData = [
      { name: 'קל', value: difficultyCount.easy, color: '#10B981' },
      { name: 'רגיל', value: difficultyCount.normal, color: '#F59E0B' },
      { name: 'קשה', value: difficultyCount.hard, color: '#EF4444' },
      { name: 'מומחה', value: difficultyCount.expert, color: '#8B5CF6' },
    ].filter(d => d.value > 0);

    return {
      totalAttempts: attempts.length,
      globalAverage: Math.round(totalScore / attempts.length),
      trendData,
      pieData
    };
  }, [attempts]);

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-blue-600" size={48} /></div>;
  if (!stats) return <div className="text-center p-10 bg-white rounded-2xl">אין מספיק נתונים במערכת להצגת סטטיסטיקות.</div>;

  return (
    <div className="space-y-6">
      
      {/* קלפי מידע עליונים */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center"><CheckCircle2 size={28}/></div>
          <div><div className="text-gray-500 text-sm font-bold">סך הכל מבחנים שבוצעו</div><div className="text-3xl font-black text-gray-900">{stats.totalAttempts}</div></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-14 h-14 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center"><TrendingUp size={28}/></div>
          <div><div className="text-gray-500 text-sm font-bold">ממוצע ציונים ארצי</div><div className="text-3xl font-black text-gray-900">{stats.globalAverage}</div></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center"><Users size={28}/></div>
          <div><div className="text-gray-500 text-sm font-bold">ימי פעילות מוקלטים</div><div className="text-3xl font-black text-gray-900">{stats.trendData.length}</div></div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* גרף מגמת ציונים (Area Chart) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 md:col-span-2">
          <h3 className="font-bold text-gray-800 mb-6 text-lg">מגמת ממוצע ציונים (10 ימים אחרונים)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trendData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{fontSize: 12}} stroke="#9ca3af" />
                <YAxis domain={[0, 100]} tick={{fontSize: 12}} stroke="#9ca3af" />
                <RechartsTooltip />
                <Area type="monotone" dataKey="average" name="ממוצע ציון" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* גרף פופולריות רמות קושי (Pie Chart) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-6 text-lg text-center">התפלגות מבחנים לפי קושי</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {stats.pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-4">
            {stats.pieData.map(item => (
              <div key={item.name} className="flex items-center gap-1 text-xs font-bold text-gray-600">
                <div className="w-3 h-3 rounded-full" style={{backgroundColor: item.color}}></div> {item.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};