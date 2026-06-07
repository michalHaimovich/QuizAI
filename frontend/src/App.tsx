import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Loader2 } from 'lucide-react';

// --- ייבוא הוקים להגנת נתיבים ---
import { ProtectedRoute } from './pages/auth/ProtectedRoute';

// ==========================================
// טעינה עצילה (Lazy Loading) של העמודים
// הטריק עם ה-then מאפשר לנו להשתמש ב-export const (Named Exports) במקום export default
// ==========================================
const HomePage = lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const LoginPage = lazy(() => import('./pages/auth/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/auth/Registration').then(m => ({ default: m.RegisterPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const PremiumPage = lazy(() => import('./pages/PremiumPage').then(m => ({ default: m.PremiumPage })));
const GenerateQuizPage = lazy(() => import('./pages/GenerateQuizPage').then(m => ({ default: m.GenerateQuizPage })));
const SearchQuizzesPage = lazy(() => import('./pages/SearchQuizzesPage').then(m => ({ default: m.SearchQuizzesPage })));
const TakeQuizPage = lazy(() => import('./pages/TakeQuizPage').then(m => ({ default: m.TakeQuizPage })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));

// מסך טעינה גלובלי שיוצג בזמן שקוד של עמוד יורד מהשרת למשתמש
const PageLoader = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <Loader2 className="animate-spin text-blue-600" size={48} />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      {/* AuthProvider עוטף את כל האפליקציה מבחוץ! מקור האמת הגלובלי */}
      <AuthProvider>
        {/* Suspense עוטף את הראוטים ודואג להציג ספינר כל עוד העמוד המבוקש בטעינה */}
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* --- אזור 1: נתיבים ציבוריים --- */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* --- אזור 2: נתיבים מאובטחים --- */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/dashboard/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/dashboard/create" element={<ProtectedRoute><GenerateQuizPage /></ProtectedRoute>} />
            <Route path="/dashboard/search" element={<ProtectedRoute><SearchQuizzesPage /></ProtectedRoute>} />
            <Route path="/dashboard/premium" element={<ProtectedRoute><PremiumPage /></ProtectedRoute>} />
            <Route path="/dashboard/quiz/:id" element={<ProtectedRoute><TakeQuizPage /></ProtectedRoute>} />

            {/* --- אזור 3: אזור מנהל המערכת (Admin) --- */}
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />

            {/* --- אזור 4: תפיסת שגיאות --- */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;