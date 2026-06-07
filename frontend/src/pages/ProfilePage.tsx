import React, { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Crown, Edit3, Save, X, BarChart2, PieChart as PieChartIcon, Target, Loader2 } from 'lucide-react';
import { DashboardLayout } from '../components/common/DashboardLayout';
import apiClient from '../api/axiosClient'; 
import { 
  PieChart, Pie, Cell, 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line, CartesianGrid
} from 'recharts';
import { useAuth } from '../context/AuthContext';

// סכמת ולידציה מעודכנת המאפשרת גם מחרוזת ריקה במקרה שהאימייל לא חובה
const updateProfileSchema = z.object({
  name: z.string().min(2, 'שם חייב להכיל לפחות 2 אותיות'),
  email: z.string().email('כתובת אימייל לא חוקית').optional().or(z.literal(''))
});
type UpdateFormData = z.infer<typeof updateProfileSchema>;

export const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('');
  
  const [attempts, setAttempts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // סטייטים של עדכון הפרופיל
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<UpdateFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: user?.name, email: user?.email }
  });

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const response = await apiClient.get('/attempts');
        setAttempts(response.data.data);
        
        if (response.data.data.length > 0) {
          const firstTopic = response.data.data.find((a: any) => a.quizId?.topic)?.quizId?.topic;
          if (firstTopic) setSelectedTopic(firstTopic);
        }
      } catch (err) {
        setError('שגיאה בטעינת נתוני המבחנים');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAttempts();
  }, []);

  const stats = useMemo(() => {
    if (!attempts || attempts.length === 0) return null;

    let totalScore = 0;
    let totalSuccess = 0;
    let totalFail = 0;
    let totalSkip = 0;
    
    const difficultyMap: Record<string, { total: number, count: number }> = {};
    const topicMap: Record<string, { total: number, count: number, history: any[] }> = {};

    const scoresOverTime = attempts.map(attempt => {
      totalScore += attempt.score || 0;
      totalSuccess += attempt.successCount || 0;
      totalFail += attempt.failCount || 0;
      totalSkip += attempt.skippedCount || 0;

      const difficulty = attempt.quizId?.difficulty || 'unknown';
      const topic = attempt.quizId?.topic || 'כללי';
      const dateStr = new Date(attempt.createdAt).toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' });

      if (!difficultyMap[difficulty]) difficultyMap[difficulty] = { total: 0, count: 0 };
      difficultyMap[difficulty].total += attempt.score;
      difficultyMap[difficulty].count += 1;

      if (!topicMap[topic]) topicMap[topic] = { total: 0, count: 0, history: [] };
      topicMap[topic].total += attempt.score;
      topicMap[topic].count += 1;
      topicMap[topic].history.push({ date: dateStr, score: attempt.score });

      return { date: dateStr, score: attempt.score };
    });

    const averageScore = Math.round(totalScore / attempts.length);
    
    const questionsPie = [
      { name: 'נכון', value: totalSuccess, color: '#10B981' },
      { name: 'שגוי', value: totalFail, color: '#EF4444' },
      { name: 'דולג', value: totalSkip, color: '#9CA3AF' }
    ].filter(item => item.value > 0); 

    const diffTranslation: Record<string, string> = { easy: 'קל', normal: 'רגיל', hard: 'קשה', expert: 'מומחה' };
    const difficultyBar = Object.entries(difficultyMap).map(([diff, data]) => ({
      name: diffTranslation[diff] || diff,
      score: Math.round(data.total / data.count)
    }));

    const radarData = Object.entries(topicMap).map(([top, data]) => ({
      subject: top,
      score: Math.round(data.total / data.count),
      fullMark: 100
    }));

    return {
      averageScore,
      totalTests: attempts.length,
      questionsPie,
      scoresOverTime,
      difficultyBar,
      topicMap,
      radarData,
      availableTopics: Object.keys(topicMap)
    };
  }, [attempts]);

  const onSubmit = async (data: UpdateFormData) => {
    setIsUpdating(true);
    setUpdateError(null);

    // מסנן את האימייל אם הוא נשלח ריק כדי לא להקריס את השרת
    const payload = { ...data };
    if (!payload.email) {
      delete payload.email;
    }

    try {
      // נשלח לשרת ללא שדה טלפון כלל
      await apiClient.put('/users/profile', payload);
      
      // אם Axios לא זרק שגיאה - הבקשה עברה בהצלחה. נעדכן את הסטייט וה-Session
      const updatedUser = { ...user, ...data };
      sessionStorage.setItem('user', JSON.stringify(updatedUser));
      updateUser(updatedUser);
      setIsEditing(false); 
      
    } catch (error: any) {
      if (error.response && error.response.data) {
        setUpdateError(error.response.data.message || 'שגיאה בעדכון הפרופיל');
      } else {
        setUpdateError('שגיאת תקשורת עם השרת');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) return <DashboardLayout><div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-blue-600" size={48} /></div></DashboardLayout>;
  if (error) return <DashboardLayout><div className="text-center text-red-500 mt-10">{error}</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* === פרטי המשתמש וטופס עריכה === */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 relative">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gradient-to-tr from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                {user?.name.charAt(0)}
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900">{user?.name}</h1>
                <p className="text-gray-500">{user?.email}</p>
                {/* הטלפון נשאר רק בתצוגה במידה והוא קיים, אך לא ניתן לעריכה */}
                {user?.phone && <p className="text-gray-400 text-sm mt-1">{user.phone}</p>}
                <div className="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-bold">
                  {user?.role === 'premium' ? <><Crown size={14} className="text-yellow-500"/> Premium</> : 'משתמש רגיל'}
                </div>
              </div>
            </div>
            
            {!isEditing && (
              <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium transition">
                <Edit3 size={18} /> ערוך פרופיל
              </button>
            )}
          </div>

          {isEditing && (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 bg-gray-50 p-6 rounded-2xl border border-gray-200">
              {/* שינוי ל-grid-cols-2 עקב הסרת שדה הטלפון */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">שם מלא</label>
                  <input {...register('name')} className="mt-1 block w-full border border-gray-300 rounded-md p-2" />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">אימייל</label>
                  <input {...register('email')} type="email" className="mt-1 block w-full border border-gray-300 rounded-md p-2" />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
              </div>

              {/* תצוגת שגיאת השרת */}
              {updateError && (
                <div className="mt-4 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                  {updateError}
                </div>
              )}

              {/* כפתורים עם חיווי של טעינה */}
              <div className="mt-4 flex gap-3">
                <button 
                  type="submit" 
                  disabled={isUpdating}
                  className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {isUpdating ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  {isUpdating ? 'שומר...' : 'שמור שינויים'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsEditing(false)} 
                  disabled={isUpdating}
                  className="flex items-center gap-2 bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  <X size={18} /> ביטול
                </button>
              </div>
            </form>
          )}
        </div>

        {/* === סטטיסטיקות === */}
        {!stats ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-700">עדיין אין נתונים להציג</h2>
            <p className="text-gray-500 mt-2">בצע את המבחן הראשון שלך כדי לראות את הסטטיסטיקות מתעוררות לחיים!</p>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-gray-900 mt-10">סקירה כללית</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
                <div className="text-gray-500 text-sm font-medium mb-1">ציון ממוצע</div>
                <div className="text-4xl font-black text-blue-600">{stats.averageScore}</div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
                <div className="text-gray-500 text-sm font-medium mb-1">מבחנים שבוצעו</div>
                <div className="text-4xl font-black text-indigo-600">{stats.totalTests}</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-700 mb-6 text-center flex items-center justify-center gap-2"><PieChartIcon size={20}/> סך הכל שאלות</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.questionsPie} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {stats.questionsPie.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-700 mb-6 text-center flex items-center justify-center gap-2"><BarChart2 size={20}/> היסטוריית ציונים</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.scoresOverTime}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                      <XAxis dataKey="date" stroke="#9CA3AF" tick={{fontSize: 12}} />
                      <YAxis stroke="#9CA3AF" tick={{fontSize: 12}} domain={[0, 100]} />
                      <Tooltip cursor={{fill: '#F3F4F6'}} />
                      <Bar dataKey="score" name="ציון" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="mt-12 relative">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Crown className="text-yellow-500" /> אנליטיקה מתקדמת (Premium)
              </h2>

              {user?.role !== 'premium' && (
                <div className="absolute inset-0 top-12 z-10 bg-white/60 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center border border-yellow-200">
                  <Crown size={48} className="text-yellow-500 mb-4" />
                  <h3 className="text-2xl font-black text-gray-900 mb-2">תוכן בלעדי ל-Premium</h3>
                  <button className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 px-8 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition mt-4">
                    שדרג ל-Premium
                  </button>
                </div>
              )}

              <div className={`grid md:grid-cols-2 gap-8 ${user?.role !== 'premium' ? 'opacity-30 pointer-events-none' : ''}`}>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-700 mb-6 text-center flex items-center justify-center gap-2"><Target size={20}/> ממוצע לפי רמת קושי</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.difficultyBar} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                        <XAxis type="number" domain={[0, 100]} stroke="#9CA3AF" />
                        <YAxis dataKey="name" type="category" stroke="#9CA3AF" width={80} />
                        <Tooltip />
                        <Bar dataKey="score" name="ציון ממוצע" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-700 mb-2 text-center">מפת חוזקות (נושאים)</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={stats.radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="subject" className="text-xs font-bold" />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                        <Radar name="ציון ממוצע" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 md:col-span-2">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-gray-700">התקדמות אישית לפי נושא</h3>
                    <select 
                      className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1 font-medium focus:outline-none"
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                    >
                      {stats.availableTopics.map((topic: string) => (
                        <option key={topic} value={topic}>{topic}</option>
                      ))}
                    </select>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={stats.topicMap[selectedTopic]?.history || []}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="score" name="ציון" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};