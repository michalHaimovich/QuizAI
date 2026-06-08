import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosInstance from 'axios'; 
import { useNavigate, Link } from 'react-router-dom';
import { Navbar } from '../../components/common/navbar';

// 🌟 ייבוא ה-Hook שיצרנו מה-Context
// (ייתכן שתצטרכי להתאים את מספר הנקודות בנתיב לפי מיקום הקובץ בתיקיות שלך)
import { useAuth } from '../../context/AuthContext'; 

// 1. הגדרת סכמת הולידציה
const loginSchema = z.object({
  email: z.string().min(1, 'חובה להזין אימייל').email('כתובת אימייל לא תקינה'),
  password: z.string().min(1, 'חובה להזין סיסמה'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // 🌟 שואבים את פונקציית ההתחברות הגלובלית מה-Context שלנו
  const { loginUser } = useAuth();

  // 2. אתחול הטופס
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  // 3. פונקציית השליחה והניתוב הדינמי
  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setServerError(null);

    try {
      // שליחת בקשת POST לשרת
      const response = await axiosInstance.post('http://localhost:5000/api/users/login', data, {
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.data.success && response.data.token) {
        
        // 🌟 התיקון המרכזי: 
        // במקום לכתוב רק ל-sessionStorage, אנחנו מפעילים את הפונקציה מה-Context.
        // היא תדאג גם לשמור ב-session וגם לעדכן את כל האפליקציה בבת אחת!
        loginUser(response.data.user, response.data.token);

        // 🌟 ניתוב מפוצל לפי תפקיד המשתמש (Role-Based Routing)
        if (response.data.user && response.data.user.role === 'admin') {
          navigate('/admin'); // מנהל מועבר ישירות אל פאנל המנהל
        } else {
          navigate('/dashboard'); // משתמש רגיל או פרימיום מועבר ל-Dashboard הרגיל
        }
      }
    } catch (error: any) {
      // תפיסת שגיאות שחזרו מהשרת
      if (error.response && error.response.data) {
        setServerError(error.response.data.message || error.response.data.error || 'פרטי ההתחברות שגויים');
      } else {
        setServerError('שגיאת תקשורת. השרת כנראה לא פועל.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8" dir="rtl">
        <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
          <div>
            <h2 className="text-center text-3xl font-extrabold text-gray-900">
              התחברות למערכת
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              או{' '}
              <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500 transition">
                צור משתמש חדש
              </Link>
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">

              {/* שדה אימייל */}
              <div>
                <label className="block text-sm font-medium text-gray-700">דואר אלקטרוני</label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="example@mail.com"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-right"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              {/* שדה סיסמה */}
              <div>
                <label className="block text-sm font-medium text-gray-700">סיסמה</label>
                <input
                  {...register('password')}
                  type="password"
                  placeholder="••••••••"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-right"
                />
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>

            </div>

            {/* הצגת שגיאות מהשרת */}
            {serverError && (
              <div className="bg-red-50 border-r-4 border-red-500 p-4 text-right">
                <p className="text-sm text-red-700">{serverError}</p>
              </div>
            )}

            {/* כפתור שליחה */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition font-bold"
              >
                {isLoading ? 'מתחבר...' : 'כניסה'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};