import React, { useState, useEffect } from 'react';
import { Trash2, Loader2, Globe, Lock } from 'lucide-react';
import apiClient from '../../api/axiosClient';

export const AdminQuizzesTab = () => {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await apiClient.get('/quizzes?limit=100'); // משיכת כמות גדולה למנהל
      if (response.data.success) setQuizzes(response.data.data);
    } catch (error) {
      console.error("שגיאה בטעינת מבחנים");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('למחוק מבחן זה לצמיתות?')) return;
    try {
      await apiClient.delete(`/quizzes/${id}`);
      setQuizzes(quizzes.filter(q => q._id !== id));
    } catch (error) {
      alert('שגיאה במחיקה');
    }
  };

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

  const diffTranslation: Record<string, string> = { easy: 'קל', normal: 'רגיל', hard: 'קשה', expert: 'מומחה' };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 bg-gray-50">
        <h2 className="text-xl font-bold text-gray-800">מאגר המבחנים הכללי ({quizzes.length})</h2>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-100">
              <th className="p-4 font-bold">נושא המבחן</th>
              <th className="p-4 font-bold">רמת קושי</th>
              <th className="p-4 font-bold">נראות</th>
              <th className="p-4 font-bold">כמות שאלות</th>
              <th className="p-4 font-bold text-center">פעולות</th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map(quiz => (
              <tr key={quiz._id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                <td className="p-4 font-medium text-gray-900">{quiz.topic}</td>
                <td className="p-4 text-gray-600">{diffTranslation[quiz.difficulty] || quiz.difficulty}</td>
                <td className="p-4">
                  {quiz.isPublic ? (
                    <span className="text-green-600 flex items-center gap-1 text-xs font-bold"><Globe size={14}/> ציבורי</span>
                  ) : (
                    <span className="text-red-500 flex items-center gap-1 text-xs font-bold"><Lock size={14}/> פרטי</span>
                  )}
                </td>
                <td className="p-4 text-gray-600 font-medium">{quiz.questions?.length || 0}</td>
                <td className="p-4 flex justify-center gap-2">
                  <button 
                    onClick={() => handleDelete(quiz._id)} 
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="מחק מבחן"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};