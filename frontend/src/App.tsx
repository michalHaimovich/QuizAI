import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// --- ייבוא עמודים ציבוריים ---
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/Registration';

// --- ייבוא עמודים מאובטחים ---
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProtectedRoute } from './pages/auth/ProtectedRoute';
import { PremiumPage } from './pages/PremiumPage';
import { GenerateQuizPage } from './pages/GenerateQuizPage';
import { SearchQuizzesPage } from './pages/SearchQuizzesPage';
import { TakeQuizPage } from './pages/TakeQuizPage';

// --- ייבוא פאנל המנהל החדש ---
import { AdminDashboard } from './pages/admin/AdminDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        {/* ==========================================
            אזור 1: נתיבים ציבוריים (פתוחים לכולם)
            ========================================== */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* ==========================================
            אזור 2: נתיבים מאובטחים (דורשים התחברות)
            ========================================== */}
        
        {/* עמוד לוח הבקרה הראשי למשתמשים */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } 
        />
        
        {/* עמוד הפרופיל */}
        <Route 
          path="/dashboard/profile" 
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } 
        />

        {/* נתיבי משתמשים נוספים */}
        <Route 
          path="/dashboard/create" 
          element={<ProtectedRoute><GenerateQuizPage /></ProtectedRoute>} 
        />
        <Route 
          path="/dashboard/search" 
          element={<ProtectedRoute><SearchQuizzesPage /></ProtectedRoute>} 
        />
        <Route 
          path="/dashboard/premium" 
          element={<ProtectedRoute><PremiumPage /></ProtectedRoute>} 
        />
        <Route
          path="/dashboard/quiz/:id"
          element={<ProtectedRoute><TakeQuizPage /></ProtectedRoute>}
        />

        {/* ==========================================
            אזור 3: אזור מנהל המערכת (Admin)
            ========================================== */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />

        {/* ==========================================
            אזור 4: תפיסת שגיאות (404 Fallback)
            ========================================== */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;