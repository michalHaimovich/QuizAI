import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, PlayCircle, BookOpen, Globe, Lock, Loader2, ChevronRight, ChevronLeft } from 'lucide-react';
import { DashboardLayout } from '../components/common/DashboardLayout';
import apiClient from '../api/axiosClient';

interface Quiz {
  _id: string;
  topic: string;
  difficulty: string;
  isPublic: boolean;
  creator: any;
  questions: any[];
}

export const SearchQuizzesPage = () => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(sessionStorage.getItem('user') || '{}');

  // ניהול מצבי נתונים
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ניהול מצבי סינון ודפדוף
  const [searchTopic, setSearchTopic] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [showOnlyMine, setShowOnlyMine] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // משיכת הנתונים מהשרת (מופעל אוטומטית כשהפילטרים או העמוד משתנים)
  useEffect(() => {
    // מנגנון Debounce: השהיית הקריאה כדי לא להעמיס על השרת בהקלדה מהירה
    const delayDebounceFn = setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        // הרכבת פרמטרי השאילתה (Query Parameters) לשרת
        const params = new URLSearchParams();
        if (searchTopic) params.append('topic', searchTopic);
        if (selectedDifficulty) params.append('difficulty', selectedDifficulty);
        params.append('page', currentPage.toString());
        params.append('limit', '9'); // נבקש 9 מבחנים בכל עמוד (מתאים לתצוגת גריד 3x3)

        const response = await apiClient.get(`/quizzes?${params.toString()}`);
        
        if (response.data.success) {
          setQuizzes(response.data.data);
          setTotalPages(response.data.pagination.totalPages || 1);
        }
      } catch (err) {
        setError('שגיאה בטעינת המבחנים מהשרת.');
      } finally {
        setIsLoading(false);
      }
    }, 500); // המתנה של חצי שנייה

    return () => clearTimeout(delayDebounceFn); // ניקוי הטיימר אם המשתמש ממשיך להקליד
  }, [searchTopic, selectedDifficulty, currentPage]);

  // סינון צד-לקוח עבור "המבחנים שלי" 
  // (מכיוון שהשרת לא תומך כרגע בפרמטר isMine דרך ה-Query, נסנן את התוצאות שחזרו)
  const displayedQuizzes = showOnlyMine 
    ? quizzes.filter(q => q.creator === currentUser.id || q.creator?._id === currentUser.id)
    : quizzes;

  // תרגום רמות הקושי לתצוגה
  const diffTranslation: Record<string, string> = { 
    easy: 'קל', normal: 'רגיל', hard: 'קשה', expert: 'מומחה' 
  };
  const diffColors: Record<string, string> = {
    easy: 'bg-green-100 text-green-800 border-green-200',
    normal: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    hard: 'bg-orange-100 text-orange-800 border-orange-200',
    expert: 'bg-red-100 text-red-800 border-red-200'
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto py-8">
        
        {/* כותרת העמוד */}
        <div className="mb-10 text-center md:text-right">
          <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center justify-center md:justify-start gap-3">
            <BookOpen className="text-blue-600" size={40} /> מאגר המבחנים
          </h1>
          <p className="text-lg text-gray-600 font-medium">
            חפש, סנן ובחר את המבחן הבא שלך מתוך מאגר השאלות המקיף שיצרה הקהילה (והבינה המלאכותית).
          </p>
        </div>

        {/* סרגל הכלים והסינון */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          
          <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto flex-1">
            {/* חיפוש חופשי (נושא) */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                placeholder="חפש לפי נושא (למשל: Python, היסטוריה)..."
                value={searchTopic}
                onChange={(e) => { setSearchTopic(e.target.value); setCurrentPage(1); }}
                className="w-full pl-4 pr-10 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
            </div>

            {/* סינון רמת קושי */}
            <div className="relative w-full md:w-48">
              <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={selectedDifficulty}
                onChange={(e) => { setSelectedDifficulty(e.target.value); setCurrentPage(1); }}
                className="w-full pl-4 pr-10 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition appearance-none bg-white"
              >
                <option value="">כל הרמות</option>
                <option value="easy">קל</option>
                <option value="normal">רגיל</option>
                <option value="hard">קשה</option>
                <option value="expert">מומחה</option>
              </select>
            </div>
          </div>

          {/* מתג "המבחנים שלי" */}
          <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-xl border border-gray-200">
            <span className="text-gray-700 font-bold">הצג רק את המבחנים שלי</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={showOnlyMine}
                onChange={(e) => setShowOnlyMine(e.target.checked)}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>

        {/* אזור הצגת התוצאות */}
        {isLoading ? (
          <div className="flex flex-col justify-center items-center h-64 gap-4">
            <Loader2 className="animate-spin text-blue-600" size={48} />
            <span className="text-gray-500 font-medium">טוען מבחנים...</span>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-600 p-6 rounded-2xl text-center font-bold border border-red-200">
            {error}
          </div>
        ) : displayedQuizzes.length === 0 ? (
          <div className="bg-white p-16 rounded-3xl border border-gray-100 text-center shadow-sm">
            <Search size={64} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">לא נמצאו תוצאות</h2>
            <p className="text-gray-500">נסה לשנות את מילות החיפוש או את רמת הקושי שהגדרת.</p>
          </div>
        ) : (
          <>
            {/* רשת כרטיסיות המבחנים */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedQuizzes.map((quiz) => (
                <div key={quiz._id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 flex flex-col overflow-hidden group">
                  
                  {/* האדר הכרטיסייה (חיווי פרטיות ורמת קושי) */}
                  <div className="p-5 pb-0 flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${diffColors[quiz.difficulty]}`}>
                      {diffTranslation[quiz.difficulty]}
                    </span>
                    {quiz.isPublic ? (
                      <span className="text-gray-400 flex items-center gap-1 text-xs font-medium"><Globe size={14}/> ציבורי</span>
                    ) : (
                      <span className="text-blue-500 flex items-center gap-1 text-xs font-medium"><Lock size={14}/> פרטי</span>
                    )}
                  </div>

                  {/* תוכן הכרטיסייה */}
                  <div className="px-5 flex-1">
                    <h3 className="text-xl font-black text-gray-900 mb-2 line-clamp-2">{quiz.topic}</h3>
                    <p className="text-gray-500 text-sm mb-4 font-medium">
                      {quiz.questions?.length || 0} שאלות במבחן
                    </p>
                  </div>

                  {/* אזור פעולה (כפתור התחלה) */}
                  <div className="p-5 pt-0 mt-auto">
                    <button 
                      onClick={() => navigate(`/dashboard/quiz/${quiz._id}`)}
                      className="w-full bg-gray-50 hover:bg-blue-600 text-blue-600 hover:text-white font-bold py-3 rounded-xl transition-colors duration-300 flex justify-center items-center gap-2 group-hover:bg-blue-600 group-hover:text-white"
                    >
                      <PlayCircle size={20} /> התחל מבחן עכשיו
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* בקרת דפדוף (Pagination) */}
            {totalPages > 1 && (
              <div className="mt-12 flex justify-center items-center gap-6">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition"
                >
                  <ChevronRight size={24} className="text-gray-700" />
                </button>
                <span className="font-bold text-gray-700">
                  עמוד {currentPage} מתוך {totalPages}
                </span>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition"
                >
                  <ChevronLeft size={24} className="text-gray-700" />
                </button>
              </div>
            )}
          </>
        )}

      </div>
    </DashboardLayout>
  );
};