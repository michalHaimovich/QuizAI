import React, { useState, useEffect, useMemo } from 'react';
import apiClient from '../../api/axiosClient';
import { Plus, BookOpen, Loader2, Sparkles } from 'lucide-react';

export const AdminQuizzesTab = () => {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [topicFilter, setTopicFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTopic, setNewTopic] = useState('');
  const [newDifficulty, setNewDifficulty] = useState('normal');
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchQuizzes = () => {
    setLoading(true);
    apiClient.get('/quizzes')
      .then(res => setQuizzes(res.data.data || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchQuizzes(); }, []);

  // 🛠️ סינון המבחנים בפרונטאנד
  const filteredQuizzes = useMemo(() => {
    return quizzes.filter(q => {
      const matchesTopic = q.topic?.toLowerCase().includes(topicFilter.toLowerCase());
      const matchesDifficulty = difficultyFilter === 'all' || q.difficulty === difficultyFilter;
      return matchesTopic && matchesDifficulty;
    });
  }, [quizzes, topicFilter, difficultyFilter]);

  const handleCreateSystemQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic) return;
    setIsGenerating(true);

    try {
      await apiClient.post('/quizzes/generate', {
        topic: newTopic,
        difficulty: newDifficulty,
        forceCreate: true,
        isPublic: true // 🌟 מנהל יוצר ישירות מבחן מערכת ציבורי לכולם
      });
      setShowCreateModal(false);
      setNewTopic('');
      fetchQuizzes();
    } catch (err) {
      alert('שגיאה ביצירת מבחן המערכת');
    } finally {
      setIsGenerating(false);
    }
  };

  const diffTranslations: any = { easy: 'קל', normal: 'רגיל', hard: 'קשה', expert: 'מומחה' };

  return (
    <div className="space-y-6 text-right">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
          <input
            type="text"
            placeholder="חפש לפי נושא..."
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
          />
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-700 focus:outline-none"
          >
            <option value="all">כל הרמות</option>
            <option value="easy">קל</option>
            <option value="normal">רגיל</option>
            <option value="hard">קשה</option>
            <option value="expert">מומחה</option>
          </select>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm shadow-sm transition"
        >
          <Plus size={16} /> יצירת מבחן מערכת רשמי (AI)
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-blue-600" size={32} /></div>
      ) : filteredQuizzes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 text-gray-400">אין מבחנים התואמים את קריטריוני החיפוש.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <div key={quiz._id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-black ${
                    quiz.isPublic ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {quiz.isPublic ? 'מבחן מערכת' : 'מבחן פרטי'}
                  </span>
                  <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded">
                    {diffTranslations[quiz.difficulty] || quiz.difficulty}
                  </span>
                </div>
                <h4 className="text-lg font-black text-gray-900 mb-2 flex items-center gap-2">
                  <BookOpen size={18} className="text-blue-500" /> {quiz.topic}
                </h4>
                <p className="text-gray-400 text-xs font-medium">מספר שאלות מובנות: {quiz.questions?.length || 0}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 text-right" dir="rtl">
            <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
              <Sparkles className="text-blue-500" size={20} /> יצירת מבחן מערכת רשמי
            </h3>
            <form onSubmit={handleCreateSystemQuiz} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">נושא המבחן</label>
                <input
                  type="text" required value={newTopic} onChange={(e) => setNewTopic(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  placeholder="לדוגמה: React, Node.js..."
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">רמת קושי</label>
                <select
                  value={newDifficulty} onChange={(e) => setNewDifficulty(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold focus:outline-none"
                >
                  <option value="easy">קל</option>
                  <option value="normal">רגיל</option>
                  <option value="hard">קשה</option>
                  <option value="expert">מומחה</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit" disabled={isGenerating}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl text-sm transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isGenerating && <Loader2 className="animate-spin" size={16} />}
                  {isGenerating ? 'מייצר שאלות...' : 'ייצר מבחן מערכת'}
                </button>
                <button
                  type="button" onClick={() => setShowCreateModal(false)} disabled={isGenerating}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-sm transition"
                >
                  ביטול
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};