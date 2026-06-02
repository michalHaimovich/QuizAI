import React, { useEffect, useState, useMemo } from 'react';
import apiClient from '../../api/axiosClient';
import { Loader2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';

export const AdminStatsTab = () => {
  const [attempts, setAttempts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiClient.get('/attempts'),
      apiClient.get('/users')
    ])
    .then(([attemptsRes, usersRes]) => {
      setAttempts(attemptsRes.data.data || []);
      setUsers(usersRes.data.data || []);
    })
    .catch(err => console.error(err))
    .finally(() => setLoading(false));
  }, []);

  const processedData = useMemo(() => {
    if (attempts.length === 0) return null;

    // 1. התפלגות טווחי ציונים
    const scoreRanges = [
      { name: '0-59', count: 0 }, { name: '60-69', count: 0 },
      { name: '70-79', count: 0 }, { name: '80-89', count: 0 }, { name: '90-100', count: 0 }
    ];

    // 2. ממוצעים לפי נושאים
    const topicsMap: any = {};
    // 3. דיוק תשובות כללי במערכת
    let totalSuccess = 0, totalFail = 0, totalSkip = 0;
    // 4. ממוצעים לפי קושי
    const diffsMap: any = { easy: { t: 0, c: 0 }, normal: { t: 0, c: 0 }, hard: { t: 0, c: 0 }, expert: { t: 0, c: 0 } };
    // 5. קצב הגשות לאורך זמן
    const timelineMap: any = {};

    attempts.forEach(att => {
      const score = att.score || 0;
      if (score < 60) scoreRanges[0].count++;
      else if (score < 70) scoreRanges[1].count++;
      else if (score < 80) scoreRanges[2].count++;
      else if (score < 90) scoreRanges[3].count++;
      else scoreRanges[4].count++;

      const topic = att.quizId?.topic || 'כללי';
      if (!topicsMap[topic]) topicsMap[topic] = { name: topic, total: 0, count: 0 };
      topicsMap[topic].total += score;
      topicsMap[topic].count++;

      totalSuccess += att.successCount || 0;
      totalFail += att.failCount || 0;
      totalSkip += att.skippedCount || 0;

      const diff = att.quizId?.difficulty;
      if (diffsMap[diff]) {
        diffsMap[diff].total += score;
        diffsMap[diff].count++;
      }

      const dateStr = new Date(att.createdAt).toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' });
      timelineMap[dateStr] = (timelineMap[dateStr] || 0) + 1;
    });

    // 6. פילוח סוגי מנויים במערכת (מתוך מערך המשתמשים שהבאנו)
    let premiumCount = 0, regularCount = 0, adminCount = 0;
    users.forEach(u => {
      if (u.role === 'premium') premiumCount++;
      else if (u.role === 'admin') adminCount++;
      else regularCount++;
    });

    return {
      scoreRanges,
      topicAverages: Object.values(topicsMap).map((t: any) => ({ name: t.name, avg: Math.round(t.total / t.count) })),
      globalQuestionsPie: [
        { name: 'נכון', value: totalSuccess, color: '#10B981' },
        { name: 'שגוי', value: totalFail, color: '#EF4444' },
        { name: 'דולג', value: totalSkip, color: '#9CA3AF' }
      ],
      difficultyBar: Object.entries(diffsMap).map(([k, v]: any) => ({
        name: k === 'easy' ? 'קל' : k === 'normal' ? 'רגיל' : k === 'hard' ? 'קשה' : 'מומחה',
        avg: v.count > 0 ? Math.round(v.total / v.count) : 0
      })),
      timeline: Object.entries(timelineMap).map(([date, count]) => ({ date, count })).reverse(),
      subscriptionPie: [
        { name: 'משתמשים רגילים', value: regularCount, color: '#6B7280' },
        { name: 'מנויי Premium', value: premiumCount, color: '#F59E0B' },
        { name: 'מנהלי מערכת', value: adminCount, color: '#EF4444' }
      ].filter(item => item.value > 0)
    };
  }, [attempts, users]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-600" size={48} /></div>;
  if (!processedData) return <div className="text-center py-20 text-gray-500 bg-white border rounded-2xl">אין מספיק נתונים במערכת להצגת הסטטיסטיקות.</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-right" dir="rtl">
      
      {/* גרף 1 */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-sm font-bold text-gray-800 mb-4">1. התפלגות ציוני הסטודנטים במערכת (כמות פתרונות)</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={processedData.scoreRanges}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis /><Tooltip />
              <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} name="כמות מבחנים" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* גרף 2 */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-sm font-bold text-gray-800 mb-4">2. ממוצע ציונים משוקלל לפי נושא פיתוח</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={processedData.topicAverages}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis domain={[0, 100]} /><Tooltip />
              <Bar dataKey="avg" fill="#10B981" radius={[4, 4, 0, 0]} name="ציון ממוצע" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* גרף 3 */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-sm font-bold text-gray-800 mb-4">3. פילוח דיוק כלל התשובות והידע הגלובלי</h4>
        <div className="h-64 flex justify-center items-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={processedData.globalQuestionsPie} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={4} dataKey="value">
                {processedData.globalQuestionsPie.map((entry, index) => <Cell key={index} fill={entry.color} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* גרף 4 */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-sm font-bold text-gray-800 mb-4">4. השוואת ציונים ממוצעים ביחס לרמת קושי</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={processedData.difficultyBar} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" domain={[0, 100]} /><YAxis dataKey="name" type="category" width={60} /><Tooltip />
              <Bar dataKey="avg" fill="#8B5CF6" radius={[0, 4, 4, 0]} name="ציון ממוצע" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* גרף 5 */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-sm font-bold text-gray-800 mb-4">5. קצב פעילות המערכת והגשת מבחנים לאורך זמן</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={processedData.timeline}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" /><YAxis /><Tooltip />
              <Area type="monotone" dataKey="count" stroke="#F59E0B" fill="#FEF3C7" strokeWidth={2} name="מבחנים שהוגשו" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* גרף 6 */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <h4 className="text-sm font-bold text-gray-800 mb-4">6. התפלגות סוגי המנויים הפעילים במערכת</h4>
        <div className="h-64 flex justify-center items-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={processedData.subscriptionPie} cx="50%" cy="50%" innerRadius={0} outerRadius={80} paddingAngle={2} dataKey="value">
                {processedData.subscriptionPie.map((entry, index) => <Cell key={index} fill={entry.color} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};