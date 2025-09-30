// src/routes/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Kontekst hələ local storage-i yoxlayarkən heç nə göstərmə
  if (loading) {
    return <div>Yüklənir...</div>; // Və ya daha yaxşı bir Spinner komponenti
  }

  if (!isAuthenticated) {
    // İstifadəçi daxil olmayıbsa, onu login səhifəsinə yönləndir
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // İstifadəçi daxil olubsa, istədiyi səhifəni göstər
  return children;
};

export default ProtectedRoute;