import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BookOpen, Clock, EyeOff, Eye, ChevronRight, ChevronLeft, CheckCircle2, XCircle, MinusCircle, AlertTriangle, Send, Loader2, PlayCircle } from 'lucide-react';
import apiClient from '../api/axiosClient';

// --- הגדרות הטיפוסים (Types) ---
interface Question {
  _id: string;
  questionText: string;
  options: string[];
}

interface Quiz {
  _id: string;
  topic: string;
  difficulty: string;
  questions: Question[];
}

interface AttemptResult {
  successCount: number;
  failCount: number;
  skippedCount: number;
  score: number;
  feedback: string;
}

type QuizState = 'intro' | 'playing' | 'submitting' | 'results';

export const TakeQuizPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // סטייטים של המבחן
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [quizState, setQuizState] = useState<QuizState>('intro');
  const [error, setError] = useState<string | null>(null);

  // סטייטים של ניהול המענה
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  
  // סטייטים של טיימר
  const [selectedTimerMinutes, setSelectedTimerMinutes] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isTimerVisible, setIsTimerVisible] = useState(true);

  // תוצאות השרת בסיום
  const [results, setResults] = useState<AttemptResult | null>(null);

  // 1. טעינת המבחן מהשרת
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await apiClient.get(`/quizzes/${id}`);
        if (response.data.success) {
          setQuiz(response.data.data);
          // אתחול מערך התשובות עם null כמספר השאלות
          setAnswers(new Array(response.data.data.questions.length).fill(null));
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'שגיאה בטעינת המבחן');
      }
    };
    if (id) fetchQuiz();
  }, [id]);

  // 2. מנגנון מניעת יציאה (Anti-Cheat)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (quizState === 'playing') {
        e.preventDefault();
        e.returnValue = 'האם אתה בטוח שברצונך לצאת? התשובות שלך לא יישמרו!';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [quizState]);

  // 3. מנגנון הטיימר
  useEffect(() => {
    if (quizState !== 'playing' || timeLeft === null) return;

    if (timeLeft <= 0) return; // הזמן נגמר, לא עושים Submit אוטומטי לבקשתך

    const timerId = setInterval(() => {
      setTimeLeft((prev) => (prev && prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timerId);
  }, [quizState, timeLeft]);

  // התחלת המבחן
  const handleStartQuiz = () => {
    if (selectedTimerMinutes > 0) {
      setTimeLeft(selectedTimerMinutes * 60);
    }
    setQuizState('playing');
  };

  // שמירת תשובה לשאלה ספציפית
  const handleAnswerSelect = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  // הגשת המבחן לשרת
  const handleSubmitQuiz = async () => {
    setQuizState('submitting');
    try {
      const response = await apiClient.post(`/quizzes/${id}/submit`, { answers });
      if (response.data.success) {
        setResults(response.data.data);
        setQuizState('results');
      }
    } catch (err: any) {
      setError('אירעה שגיאה בהגשת המבחן. אנא נסה שוב.');
      setQuizState('playing');
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" dir="rtl">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center">
          <AlertTriangle size={64} className="mx-auto text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">אופס!</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button onClick={() => navigate('/dashboard/search')} className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold">חזור לחיפוש</button>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return <div className="min-h-screen bg-gray-50 flex justify-center items-center"><Loader2 className="animate-spin text-blue-600" size={48} /></div>;
  }

  // ==========================================
  // קומפוננטת מסך פתיחה (Intro)
  // ==========================================
  if (quizState === 'intro') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-indigo-900 flex items-center justify-center p-4" dir="rtl">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-2xl max-w-xl w-full text-center">
          <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpen size={40} />
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">{quiz.topic}</h1>
          <p className="text-gray-500 font-medium mb-8">
            רמת קושי: {quiz.difficulty} • {quiz.questions.length} שאלות
          </p>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mb-8 text-right">
            <label className="block text-gray-800 font-bold mb-2">האם תרצה להוסיף טיימר לאתגר?</label>
            <select 
              value={selectedTimerMinutes}
              onChange={(e) => setSelectedTimerMinutes(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value={0}>ללא טיימר (בקצב שלי)</option>
              <option value={5}>5 דקות</option>
              <option value={10}>10 דקות</option>
              <option value={15}>15 דקות</option>
              <option value={30}>30 דקות</option>
            </select>
          </div>

          <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl text-sm font-medium mb-8 flex items-start gap-3 text-right">
            <AlertTriangle className="flex-shrink-0 mt-0.5" size={18} />
            <p>שימו לב: לאחר התחלת המבחן לא תוכלו לצאת מהעמוד. יציאה תוביל לאיבוד כל הנתונים שלא הוגשו.</p>
          </div>

          <button 
            onClick={handleStartQuiz}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xl py-4 rounded-xl transition-all shadow-lg flex justify-center items-center gap-2"
          >
            <PlayCircle size={24} /> התחל מבחן עכשיו
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // קומפוננטת מסך תוצאות (Results)
  // ==========================================
  if (quizState === 'results' && results) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" dir="rtl">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl max-w-2xl w-full text-center">
          <h1 className="text-4xl font-black text-gray-900 mb-2">המבחן הושלם!</h1>
          <p className="text-xl text-gray-600 font-medium mb-8">{results.feedback}</p>

          <div className="w-32 h-32 rounded-full border-8 border-blue-100 flex items-center justify-center mx-auto mb-10">
            <span className="text-4xl font-black text-blue-600">{results.score}</span>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-10">
            <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
              <CheckCircle2 size={24} className="text-green-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-700">{results.successCount}</div>
              <div className="text-green-600 text-sm">תשובות נכונות</div>
            </div>
            <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
              <XCircle size={24} className="text-red-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-red-700">{results.failCount}</div>
              <div className="text-red-600 text-sm">תשובות שגויות</div>
            </div>
            <div className="bg-gray-100 p-4 rounded-2xl border border-gray-200">
              <MinusCircle size={24} className="text-gray-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-700">{results.skippedCount}</div>
              <div className="text-gray-600 text-sm">דולגו</div>
            </div>
          </div>

          <button 
            onClick={() => navigate('/dashboard/profile')}
            className="bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 px-8 rounded-xl transition shadow-lg"
          >
            חזור לפרופיל האישי
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // תצוגת מבחן פעיל (Playing / Submitting)
  // ==========================================
  const currentQuestion = quiz.questions[currentQuestionIndex];
  
  // פונקציית עיצוב זמן
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row" dir="rtl">
      
      {/* --- תפריט צד: ניווט מבחן --- */}
      <div className="md:w-80 bg-white border-l border-gray-200 flex flex-col h-auto md:h-screen sticky top-0 shadow-sm z-10">
        <div className="p-6 border-b border-gray-100 bg-gray-900 text-white">
          <h2 className="font-bold text-lg mb-1">{quiz.topic}</h2>
          <p className="text-gray-400 text-sm">{answers.filter(a => a !== null).length} מתוך {quiz.questions.length} נענו</p>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <h3 className="text-sm font-bold text-gray-500 mb-4">מפת שאלות</h3>
          <div className="grid grid-cols-5 gap-2">
            {quiz.questions.map((_, idx) => {
              const isAnswered = answers[idx] !== null;
              const isCurrent = currentQuestionIndex === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`h-10 rounded-lg font-bold transition-all flex items-center justify-center
                    ${isCurrent ? 'ring-2 ring-blue-600 ring-offset-2' : ''}
                    ${isAnswered ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}
                  `}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* --- הצגת הטיימר --- */}
        {timeLeft !== null && (
          <div className="p-6 border-t border-gray-100 bg-gray-50">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-gray-700 flex items-center gap-2"><Clock size={18}/> זמן נותר</span>
              <button onClick={() => setIsTimerVisible(!isTimerVisible)} className="text-gray-400 hover:text-gray-600">
                {isTimerVisible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {isTimerVisible ? (
              <div className={`text-3xl font-mono font-black text-center ${timeLeft === 0 ? 'text-red-600 animate-pulse' : 'text-gray-900'}`}>
                {timeLeft === 0 ? "00:00 - נגמר הזמן!" : formatTime(timeLeft)}
              </div>
            ) : (
              <div className="text-center text-gray-400 font-medium py-1">הטיימר מוסתר</div>
            )}
          </div>
        )}
      </div>

      {/* --- אזור תוכן מרכזי: הצגת השאלה --- */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        
        {/* קומפוננטת שאלה */}
        <div className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full">
          <div className="mb-8">
            <span className="text-blue-600 font-bold tracking-wider text-sm bg-blue-50 px-3 py-1 rounded-full">
              שאלה {currentQuestionIndex + 1} מתוך {quiz.questions.length}
            </span>
          </div>

          <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-10 leading-relaxed">
            {currentQuestion.questionText}
          </h2>

          <div className="space-y-4">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = answers[currentQuestionIndex] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(idx)}
                  className={`w-full text-right p-5 rounded-2xl border-2 transition-all flex items-center gap-4
                    ${isSelected 
                      ? 'border-blue-600 bg-blue-50 text-blue-800 shadow-md' 
                      : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-gray-50'
                    }
                  `}
                >
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
                    ${isSelected ? 'border-blue-600 bg-blue-600' : 'border-gray-400'}
                  `}>
                    {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
                  </div>
                  <span className="text-lg font-medium">{option}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* --- קומפוננטת שליטה (Bottom Bar) --- */}
        <div className="bg-white border-t border-gray-200 p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="max-w-4xl mx-auto flex justify-between items-center w-full">
            
            <button
              onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
              disabled={currentQuestionIndex === 0 || quizState === 'submitting'}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition"
            >
              <ChevronRight size={20} /> הקודם
            </button>

            {currentQuestionIndex === quiz.questions.length - 1 ? (
              <button
                onClick={handleSubmitQuiz}
                disabled={quizState === 'submitting'}
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl font-black transition shadow-lg disabled:opacity-70"
              >
                {quizState === 'submitting' ? <Loader2 className="animate-spin" size={20}/> : <Send size={20} />}
                {quizState === 'submitting' ? 'מגיש...' : 'הגש סיום בוחן'}
              </button>
            ) : (
              <button
                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                className="flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition shadow-md"
              >
                הבא <ChevronLeft size={20} />
              </button>
            )}

          </div>
        </div>
      </div>

    </div>
  );
};

// לא לשכוח להוסיף את הראוט בקובץ App.tsx:
// <Route path="/dashboard/quiz/:id" element={<ProtectedRoute><TakeQuizPage /></ProtectedRoute>} />