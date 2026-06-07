import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BrainCircuit, Sparkles, Search, Crown, AlertTriangle, X, Lock, Globe, Loader2, ArrowRight } from 'lucide-react';
import { DashboardLayout } from '../components/common/DashboardLayout';
import apiClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

// סכמת הוולידציה (תואמת לשרת)
const generateSchema = z.object({
    topic: z.string().min(2, "הנושא חייב להכיל לפחות 2 תווים"),
    difficulty: z.enum(['easy', 'normal', 'hard', 'expert']),
    questionNumber: z.number().min(1).max(10).optional(), // אפשרות לבחור כמה שאלות (ברירת מחדל 10)
    isPublic: z.boolean().optional() // שליטה בפרטיות (לפרימיום בלבד)
});

type GenerateFormData = z.infer<typeof generateSchema>;

export const GenerateQuizPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const isPremium = user?.role === 'premium' || user?.role === 'admin';

    const [isGenerating, setIsGenerating] = useState(false);
    const [generalError, setGeneralError] = useState<string | null>(null);

    // מצבי חלונות קופצים (Modals)
    const [existingQuizzesModal, setExistingQuizzesModal] = useState<{ count: number, formData: GenerateFormData } | null>(null);
    const [limitReachedModal, setLimitReachedModal] = useState<string | null>(null);

    const { register, handleSubmit, formState: { errors }, watch } = useForm<GenerateFormData>({
        resolver: zodResolver(generateSchema),
        defaultValues: {
            difficulty: 'normal',
            questionNumber: 5,
            isPublic: true // ברירת מחדל: ציבורי
        }
    });

    const isPublicSelection = watch('isPublic');
    const questionNumberSelection = watch('questionNumber');

    // פונקציית השליחה לשרת
    const onSubmit = async (data: GenerateFormData, forceCreate = false) => {
        setIsGenerating(true);
        setGeneralError(null);
        setExistingQuizzesModal(null); // איפוס מודאלים
        setLimitReachedModal(null);

        try {
            // אם זה ניסיון שני (אחרי התראת "כבר קיימים"), אנחנו מוסיפים את דגל ה-forceCreate
            const payload = { ...data, forceCreate };

            // נשלח לראוט המתאים (הניחי שהגדרת אותו כ- /quizzes/generate)
            const response = await apiClient.post('/quizzes/generate', payload);

            if (response.data.success) {
                // המבחן נוצר! נעביר את המשתמש לעמוד המבחן
                // (הניחי שיש עמוד שניגש ל: /dashboard/quiz/:id)
                console.log(response.data.data);

                navigate(`/dashboard/quiz/${response.data.data._id}`);
            }
        } catch (error: any) {
            const status = error.response?.status;
            const code = error.response?.data?.code;
            const errorMsg = error.response?.data?.error || 'שגיאה ביצירת המבחן';

            // 1. טיפול בשגיאת "קיימים מבחנים" (409)
            if (status === 409 && code === 'EXISTING_QUIZZES_FOUND') {
                setExistingQuizzesModal({
                    count: error.response.data.count,
                    formData: data // שומרים את מה שהקליד כדי לשלוח שוב אם ילחץ "יצר בכל זאת"
                });
            }
            // 2. טיפול בשגיאת "הגעת למכסה" (זיהוי לפי המילה "מכסת" בהודעת השגיאה שיצרת בשרת)
            else if (errorMsg.includes('מכסת')) {
                setLimitReachedModal(errorMsg);
            }
            // 3. שגיאה כללית אחרת
            else {
                setGeneralError(errorMsg);
            }
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-4xl mx-auto py-8">

                {/* כותרת העמוד */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center p-4 bg-blue-100 rounded-full mb-4 shadow-inner">
                        <BrainCircuit size={48} className="text-blue-600" />
                    </div>
                    <h1 className="text-4xl font-black text-gray-900 mb-4">מחולל המבחנים החכם</h1>
                    <p className="text-lg text-gray-600 font-medium max-w-2xl mx-auto">
                        הזן נושא, בחר רמת קושי, ותן לבינה המלאכותית שלנו להרכיב עבורך שאלון מקיף ומקצועי תוך שניות ספורות.
                    </p>
                </div>

                {/* טופס היצירה */}
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 md:p-12 relative overflow-hidden">
                    {/* עיטור ברקע */}
                    <Sparkles className="absolute top-10 left-10 text-blue-50 opacity-50" size={120} />

                    <form onSubmit={handleSubmit((data) => onSubmit(data, false))} className="relative z-10 space-y-8">

                        {/* שדה 1: נושא */}
                        <div>
                            <label className="block text-lg font-bold text-gray-800 mb-2">על מה תרצה להיבחן?</label>
                            <input
                                {...register('topic')}
                                type="text"
                                placeholder="לדוגמה: היסטוריה של המזרח התיכון, React Hooks, מבוא לכלכלה..."
                                className="w-full border-2 border-gray-200 rounded-xl p-4 text-lg focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition"
                            />
                            {errors.topic && <p className="text-red-500 text-sm mt-2 font-medium">{errors.topic.message}</p>}
                        </div>

                        {/* שדה 2: רמת קושי */}
                        <div>
                            <label className="block text-lg font-bold text-gray-800 mb-2">בחר רמת קושי</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {['easy', 'normal', 'hard', 'expert'].map((level) => (
                                    <label key={level} className="relative cursor-pointer">
                                        <input
                                            type="radio"
                                            value={level}
                                            {...register('difficulty')}
                                            className="peer sr-only"
                                        />
                                        <div className="text-center p-4 rounded-xl border-2 border-gray-200 peer-checked:border-blue-600 peer-checked:bg-blue-50 hover:bg-gray-50 transition font-bold text-gray-700 peer-checked:text-blue-700">
                                            {level === 'easy' && 'קל 🟢'}
                                            {level === 'normal' && 'רגיל 🟡'}
                                            {level === 'hard' && 'קשה 🟠'}
                                            {level === 'expert' && 'מומחה 🔴'}
                                        </div>
                                    </label>
                                ))}
                            </div>
                            {errors.difficulty && <p className="text-red-500 text-sm mt-2 font-medium">{errors.difficulty.message}</p>}
                        </div>

                        {/* שדה 3: הגדרות פרטיות (פרימיום) */}
                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                            <div className="flex items-center gap-3 mb-4">
                                <Lock className={isPremium ? "text-blue-600" : "text-gray-400"} size={24} />
                                <h3 className="text-lg font-bold text-gray-800">הגדרות חשיפה (פרטיות)</h3>
                                {!isPremium && <Crown size={18} className="text-yellow-500 ml-auto" />}
                            </div>

                            <div className="flex items-center gap-4">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        {...register('isPublic')}
                                        disabled={!isPremium}
                                        className="sr-only peer"
                                    />
                                    <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600 peer-disabled:opacity-50"></div>
                                    <span className="mr-4 text-gray-700 font-medium">
                                        {isPublicSelection ? (
                                            <span className="flex items-center gap-2"><Globe size={18} className="text-green-600" /> מבחן ציבורי (כולם יכולים לראות)</span>
                                        ) : (
                                            <span className="flex items-center gap-2"><Lock size={18} className="text-blue-600" /> מבחן פרטי (רק אני יכול לראות)</span>
                                        )}
                                    </span>
                                </label>
                            </div>

                            {!isPremium && (
                                <p className="text-sm text-gray-500 mt-3 font-medium">
                                    משתמשים רגילים מייצרים מבחנים ציבוריים בלבד. <button type="button" onClick={() => navigate('/dashboard/premium')} className="text-blue-600 hover:underline">שדרג ל-Premium</button> כדי לייצר מבחנים סודיים.
                                </p>
                            )}
                        </div>

                        {generalError && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 font-medium">
                                {generalError}
                            </div>
                        )}

                        {/* כפתור שליחה */}
                        <button
                            type="submit"
                            disabled={isGenerating}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xl py-5 rounded-2xl transition-all shadow-lg hover:shadow-xl flex justify-center items-center gap-3 disabled:opacity-70"
                        >
                            {isGenerating ? (
                                <><Loader2 size={28} className="animate-spin" /> מחולל את המבחן שלך...</>
                            ) : (
                                <><Sparkles size={28} /> התחל יצירה</>
                            )}
                        </button>
                    </form>
                </div>

                {/* =========================================
            חלון קופץ 1: כבר קיימים מבחנים (EXISTING)
            ========================================= */}
                {existingQuizzesModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

                        <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8 text-center animate-in zoom-in duration-200">
                            <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Search size={40} />
                            </div>
                            <h2 className="text-2xl font-black text-gray-900 mb-4">רגע אחד! מצאנו התאמה 🔍</h2>
                            <p className="text-lg text-gray-600 mb-8 font-medium">
                                כבר קיימים <span className="font-bold text-blue-600">{existingQuizzesModal.count} מבחנים מוכנים</span> בדיוק בנושא וברמת הקושי שביקשת במאגר שלנו.
                                האם תרצה לחסוך זמן ולתרגל אותם, או לייצר מבחן חדש לגמרי?
                            </p>

                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={() => navigate(`/dashboard/search?topic=${existingQuizzesModal.formData.topic}`)}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition shadow-md flex justify-center items-center gap-2"
                                >
                                    <Search size={20} /> קח אותי למבחנים הקיימים
                                </button>
                                <button
                                    onClick={() => onSubmit(existingQuizzesModal.formData, true)} // שולחים עם forceCreate=true
                                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 rounded-xl transition flex justify-center items-center gap-2"
                                >
                                    <Sparkles size={20} /> אני רוצה לייצר מבחן חדש בכל זאת
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* =========================================
            חלון קופץ 2: הגעה למכסת יצירה (LIMIT_REACHED)
            ========================================= */}
                {limitReachedModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

                        <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 text-center animate-in slide-in-from-bottom-10 duration-300">
                            <button
                                onClick={() => setLimitReachedModal(null)}
                                className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-2"
                            >
                                <X size={20} />
                            </button>

                            <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <AlertTriangle size={40} />
                            </div>
                            <h2 className="text-2xl font-black text-gray-900 mb-4">אופס! נגמרה המכסה 🛑</h2>
                            <p className="text-lg text-gray-600 mb-8 font-medium">
                                {limitReachedModal} {/* מציג את השגיאה המדויקת מהשרת (למשל: הגעת למכסה של 20 מבחנים) */}
                                <br /><br />
                                אל דאגה, אתה עדיין יכול לפתור אלפי מבחנים שאחרים יצרו במאגר!
                            </p>

                            <div className="flex flex-col gap-3">
                                {!isPremium && (
                                    <button
                                        onClick={() => navigate('/dashboard/premium')}
                                        className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-gray-900 font-black text-lg py-4 rounded-xl transition shadow-xl flex justify-center items-center gap-2"
                                    >
                                        <Crown size={24} /> שדרג ל-Premium (200 מבחנים)
                                    </button>
                                )}
                                <button
                                    onClick={() => navigate('/dashboard/search')}
                                    className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold py-4 rounded-xl transition flex justify-center items-center gap-2"
                                >
                                    <Search size={20} /> עבור למאגר המבחנים הציבורי <ArrowRight size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};