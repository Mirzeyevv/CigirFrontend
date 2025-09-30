// src/routes/AppRouter.jsx
import React from 'react';
import { Route, Routes } from 'react-router-dom';

// Admin imports
import LoginPage from '../pages/admin/LoginPage';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import DashboardPage from '../pages/admin/DashboardPage';
import ManageNewsCategoriesPage from '../pages/admin/ManageNewsCategoriesPage';
import ManageNewsPage from '../pages/admin/ManageNewsPage';
import AddNewsPage from '../pages/admin/AddNewsPage';
import EditNewsPage from '../pages/admin/EditNewsPage';
import ManageProjectCategoriesPage from '../pages/admin/ManageProjectCategoriesPage';
import ManageProjectsPage from '../pages/admin/ManageProjectsPage'; 
import LogsPage from '../pages/admin/LogsPage';
import AddProjectPage from '../pages/admin/AddProjectPage';
import EditProjectPage from '../pages/admin/EditProjectPage';
import RecycleBinPage from '../pages/admin/RecycleBinPage';
import ManageUsersPage from '../pages/admin/ManageUsersPage';
import AdminRoute from './AdminRoute';

// Public imports
import HomePage from '../pages/public/HomePage';

const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin/login" element={<LoginPage />} />
      
      <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>

        <Route path="dashboard" element={<DashboardPage />} />

         {/* News Routes */}
        <Route path="news" element={<ManageNewsPage />} />
        <Route path="news/new" element={<AddNewsPage />} />
        <Route path="news/edit/:id" element={<EditNewsPage />} />
        <Route path="news-categories" element={<ManageNewsCategoriesPage />} />
        
        {/* Project Routes */}
        <Route path="projects" element={<ManageProjectsPage />} />
        <Route path="projects/new" element={<AddProjectPage />} />
        <Route path="project-categories" element={<ManageProjectCategoriesPage />} />
        <Route path="projects/edit/:id" element={<EditProjectPage />} />
        
        {/* Sistem Route-ları (Yalnız Adminlər üçün) */}
        <Route path="logs" element={<AdminRoute><LogsPage /></AdminRoute>} />
        <Route path="recycle-bin" element={<AdminRoute><RecycleBinPage /></AdminRoute>} />
        <Route path="users" element={<AdminRoute><ManageUsersPage /></AdminRoute>} />

      </Route>
    </Routes>
  );
};

export default AppRouter;