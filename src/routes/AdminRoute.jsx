// src/routes/AdminRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // Məlumatlar hələ yüklənirsə, gözlə
  if (loading) {
    return <div>Yüklənir...</div>;
  }

  // Əgər istifadəçi daxil olubsa VƏ rolu 'admin'-dirsə, səhifəni göstər
  if (isAuthenticated && user?.role === 'admin') {
    return children;
  }

  // Əgər istifadəçi daxil olubsa, amma admin deyilsə, onu əsas panelə yönləndir
  // Əgər ümumiyyətlə daxil olmayıbsa, login səhifəsinə yönləndir
  return <Navigate to={isAuthenticated ? "/admin/dashboard" : "/admin/login"} replace />;
};

export default AdminRoute;