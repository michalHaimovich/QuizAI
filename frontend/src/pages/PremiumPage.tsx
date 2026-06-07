import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Crown, CheckCircle2, ShieldCheck, X, CreditCard, Loader2, Sparkles, XCircle } from 'lucide-react';
import { DashboardLayout } from '../components/common/DashboardLayout';
import apiClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

const paymentSchema = z.object({
  cardNumber: z.string().regex(/^\d{16}$/, "מספר כרטיס חייב להכיל בדיוק 16 ספרות"),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, "תוקף לא תקין, יש להזין בפורמט MM/YY"),
  cvv: z.string().regex(/^\d{3}$/, "CVV חייב להכיל בדיוק 3 ספרות")
});

type PaymentFormData = z.infer<typeof paymentSchema>;

// נגדיר את סוגי התוצאות האפשריות אחרי סיום השליחה
type PaymentResult = {
  status: 'success' | 'error';
  message: string;
} | null;

export const PremiumPage = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // הסטייט החדש שמנהל את מה שיוצג בחלון הקופץ אחרי השליחה
  const [paymentResult, setPaymentResult] = useState<PaymentResult>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema)
  });

  const onSubmit = async (data: PaymentFormData) => {
    setIsSubmitting(true);
    setPaymentResult(null); // איפוס תוצאות קודמות

    try {
      const response = await apiClient.post('/users/become-premium', data);

      if (response.data.success) {
        sessionStorage.setItem('token', response.data.token);
        sessionStorage.setItem('user', JSON.stringify(response.data.data));
        updateUser(response.data.data); 
        
        // במקום לסגור את המודאל, אנחנו משנים את התוכן שלו למסך הצלחה!
        setPaymentResult({ 
          status: 'success', 
          message: 'התשלום עבר בהצלחה! חשבונך שודרג רשמית למסלול ה-Premium.' 
        });
      }
    } catch (error: any) {
      // אם יש שגיאה, נציג מסך כישלון במודאל
      const errorMsg = error.response?.data?.message || 'שגיאה בביצוע התשלום. אנא ודא שפרטי האשראי נכונים.';
      setPaymentResult({ 
        status: 'error', 
        message: errorMsg 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // פונקציה לסגירת המודאל ואיפוסו כדי שאפשר יהיה לפתוח אותו שוב בעתיד נקי
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setPaymentResult(null), 300); // מחכים שהאנימציה תסתיים לפני האיפוס
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto py-8">
        
        {/* במקרה שהלקוח כבר שילם מראש והוא פרימיום */}
        {user?.role === 'premium' ? (
          <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-3xl p-12 text-center text-gray-900 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 flex flex-col items-center">
              <Crown size={80} className="mb-6 animate-bounce" />
              <h1 className="text-4xl font-black mb-4">אתה במסלול ה-VIP! 🌟</h1>
              <p className="text-xl font-medium max-w-2xl">
                החשבון שלך כבר משודרג ל-Premium. כל האפשרויות המתקדמות פתוחות בפניך!
              </p>
              <button onClick={() => navigate('/dashboard')} className="mt-8 bg-gray-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-gray-800 transition shadow-lg">
                חזור ללוח הבקרה
              </button>
            </div>
          </div>
        ) : (
          
          <div className="bg-gradient-to-br from-gray-900 to-indigo-950 rounded-3xl p-8 md:p-16 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3"></div>

            <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/20 text-yellow-400 font-bold text-sm border border-yellow-500/30 mb-6">
                  <Crown size={18} /> שדרוג החשבון
                </div>
                <h1 className="text-4xl md:text-5xl font-black mb-6 leading-tight">
                  קח את הלמידה שלך <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600">לשלב הבא.</span>
                </h1>
                <p className="text-lg text-gray-300 mb-8 font-medium">
                  שדרג למסלול Premium וקבל גישה מלאה לכל הכלים שהופכים סטודנטים טובים למצטיינים.
                </p>

                <ul className="space-y-5 mb-10">
                  <li className="flex items-center gap-4 text-gray-200 font-medium text-lg">
                    <div className="bg-green-500/20 p-1 rounded-full"><CheckCircle2 className="text-green-400" size={24}/></div>
                    <strong>פרטיות מלאה:</strong> יצירת מבחנים סודיים ופרטיים
                  </li>
                  <li className="flex items-center gap-4 text-gray-200 font-medium text-lg">
                    <div className="bg-green-500/20 p-1 rounded-full"><CheckCircle2 className="text-green-400" size={24}/></div>
                    <strong>ללא הגבלות:</strong> חולל עד 200 מבחני AI בחודש
                  </li>
                  <li className="flex items-center gap-4 text-gray-200 font-medium text-lg">
                    <div className="bg-green-500/20 p-1 rounded-full"><CheckCircle2 className="text-green-400" size={24}/></div>
                    <strong>אנליטיקה חכמה:</strong> גישה לגרפי חוזקות וניתוח רמות קושי
                  </li>
                </ul>

                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-3 bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-gray-900 font-black text-xl py-4 px-10 rounded-xl transition-all duration-300 shadow-xl hover:shadow-yellow-500/30 hover:-translate-y-1"
                >
                  <Sparkles size={24} /> שדרג ל-Premium עכשיו
                </button>
              </div>

              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-3xl text-center">
                <Crown size={64} className="mx-auto text-yellow-400 mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">מסלול Premium</h3>
                <div className="flex items-end justify-center gap-1 mb-6">
                  <span className="text-5xl font-black text-white">₪29</span>
                  <span className="text-gray-400 font-medium mb-1">/ לחודש</span>
                </div>
                <div className="bg-gray-900/50 rounded-xl p-4 flex items-center justify-center gap-3 text-sm text-gray-300">
                  <ShieldCheck size={20} className="text-green-400" /> תשלום מאובטח ומוצפן 
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================
            החלון הקופץ (Modal) הדינמי
            ========================================= */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div 
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => !isSubmitting && handleCloseModal()}
            />
            
            <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
              
              {/* מצב 1: מסך הצלחה (Yay!) */}
              {paymentResult?.status === 'success' ? (
                <div className="p-10 text-center flex flex-col items-center">
                  <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <CheckCircle2 size={56} />
                  </div>
                  <h2 className="text-3xl font-black text-gray-900 mb-3">יאיי! איזה כיף! 🎉</h2>
                  <p className="text-gray-600 mb-8 font-medium text-lg leading-relaxed">
                    {paymentResult.message}
                  </p>
                  <button 
                    onClick={() => navigate('/dashboard')} 
                    className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 rounded-xl transition shadow-lg text-lg"
                  >
                    חזור ללוח הבקרה
                  </button>
                </div>
              ) 
              
              /* מצב 2: מסך שגיאה (אופס) */
              : paymentResult?.status === 'error' ? (
                <div className="p-10 text-center flex flex-col items-center">
                  <div className="w-24 h-24 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
                    <XCircle size={56} />
                  </div>
                  <h2 className="text-3xl font-black text-gray-900 mb-3">אופס! משהו השתבש 😔</h2>
                  <p className="text-gray-600 mb-8 font-medium">
                    {paymentResult.message}
                  </p>
                  <div className="flex flex-col gap-3 w-full">
                    <button 
                      onClick={() => setPaymentResult(null)} // כפתור נסה שוב - מחזיר לטופס האשראי
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition shadow-md"
                    >
                      נסה שוב
                    </button>
                    <button 
                      onClick={() => navigate('/dashboard')} 
                      className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 rounded-xl transition"
                    >
                      חזור לדף הבית
                    </button>
                  </div>
                </div>
              ) 
              
              /* מצב 3: טופס התשלום הרגיל */
              : (
                <>
                  <div className="bg-gray-50 border-b border-gray-100 p-6 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <CreditCard className="text-blue-600" /> פרטי תשלום
                    </h2>
                    <button 
                      onClick={handleCloseModal}
                      disabled={isSubmitting}
                      className="text-gray-400 hover:text-gray-600 hover:bg-gray-200 p-1 rounded-full transition disabled:opacity-50"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">מספר כרטיס אשראי</label>
                      <input 
                        {...register('cardNumber')} 
                        type="text"
                        maxLength={16}
                        placeholder="0000 0000 0000 0000"
                        className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition font-mono tracking-widest text-left"
                        dir="ltr"
                      />
                      {errors.cardNumber && <p className="text-red-500 text-xs mt-1 font-medium">{errors.cardNumber.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">תוקף (MM/YY)</label>
                        <input 
                          {...register('expiryDate')} 
                          type="text"
                          maxLength={5}
                          placeholder="12/26"
                          className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition font-mono text-center"
                          dir="ltr"
                        />
                        {errors.expiryDate && <p className="text-red-500 text-xs mt-1 font-medium">{errors.expiryDate.message}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">קוד CVV</label>
                        <input 
                          {...register('cvv')} 
                          type="text"
                          maxLength={3}
                          placeholder="123"
                          className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition font-mono text-center"
                          dir="ltr"
                        />
                        {errors.cvv && <p className="text-red-500 text-xs mt-1 font-medium">{errors.cvv.message}</p>}
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full mt-4 flex items-center justify-center gap-2 bg-blue-600 text-white text-lg font-bold py-3 rounded-xl hover:bg-blue-700 transition shadow-md disabled:bg-blue-400"
                    >
                      {isSubmitting ? <Loader2 size={24} className="animate-spin" /> : <ShieldCheck size={24} />}
                      {isSubmitting ? 'מבצע חיוב...' : 'שלם ₪29 ושדרג'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};