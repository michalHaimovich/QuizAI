import React from 'react';
import { Navigate } from 'react-router-dom';

// קומפוננטה שעוטפת קומפוננטות אחרות
export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  // 1. בודקים אם יש טוקן בכספת של הדפדפן
  const token = sessionStorage.getItem('token');

  // 2. אם אין טוקן, עושים הפניה אוטומטית (Redirect) לעמוד ההתחברות
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 3. אם יש טוקן, נותנים לו להיכנס ומציגים את מה שביקש (children)
  return <>{children}</>;
};