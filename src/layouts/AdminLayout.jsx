// src/layouts/AdminLayout.jsx
import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authService from '../api/authService'; // <-- authService-i import edirik
import Logo from '../assets/images/logo.png';
import { 
  FiGrid, FiFileText, FiTag, FiBriefcase, FiGitCommit, FiLogOut, FiTrash2, FiUsers 
} from 'react-icons/fi';


const AdminLayout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // --- DƏYİŞİKLİK BURADADIR ---
  const handleLogout = async () => {
    await authService.logout(); // Yenilənmiş logout funksiyasını çağırırıq
    navigate('/admin/login');
    window.location.reload(); // Tətbiqin tam yenilənməsi üçün
  };

  const getNavLinkClass = ({ isActive }) => 
    `flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
      isActive 
        ? 'bg-sky-500/20 text-sky-400 font-semibold' 
        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
    }`;

  return (
    <div className="flex h-screen bg-slate-100 font-sans">
      <aside className="w-64 flex-shrink-0 bg-slate-800 text-white flex flex-col p-4">
        <div className="flex items-center gap-3 px-4 py-2 mb-6">
          <img src={Logo} alt="Cigir Logo" className="w-10 h-10" />
          <span className="text-xl font-bold">Cığır Admin</span>
        </div>

        <nav className="flex-grow">
          <ul className="space-y-2">
            <li><NavLink to="/admin/dashboard" className={getNavLinkClass}><FiGrid /> İdarəetmə Paneli</NavLink></li>
            
            <li className="px-4 pt-4 pb-2 text-xs font-semibold text-slate-500 uppercase">Məzmun</li>
            <li><NavLink to="/admin/news" className={getNavLinkClass}><FiFileText /> Xəbərlər</NavLink></li>
            <li><NavLink to="/admin/news-categories" className={getNavLinkClass}><FiTag /> Xəbər Kateqoriyaları</NavLink></li>
            <li><NavLink to="/admin/projects" className={getNavLinkClass}><FiBriefcase /> Layihələr</NavLink></li>
            <li><NavLink to="/admin/project-categories" className={getNavLinkClass}><FiTag /> Layihə Kateqoriyaları</NavLink></li>
            
            {/* Bu bloku yalnız rolu 'admin' olanlar görəcək */}
            {user && user.role === 'admin' && (
              <>
                <li className="px-4 pt-4 pb-2 text-xs font-semibold text-slate-500 uppercase">Sistem</li>
                <li><NavLink to="/admin/users" className={getNavLinkClass}><FiUsers /> İstifadəçilər</NavLink></li>
                <li><NavLink to="/admin/logs" className={getNavLinkClass}><FiGitCommit /> Loglar</NavLink></li>
                <li><NavLink to="/admin/recycle-bin" className={getNavLinkClass}><FiTrash2 /> Zibil Qabı</NavLink></li>
              </>
            )}

          </ul>
        </nav>
        
        <div>
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2 rounded-lg text-slate-300 hover:bg-red-500/80 hover:text-white transition-colors">
            <FiLogOut /> Çıxış
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-y-auto">
        <header className="flex justify-end items-center p-4 bg-white border-b border-slate-200 sticky top-0 z-10">
          <span className="text-slate-700">Xoş gəldin, <span className="font-semibold">{user?.username}</span></span>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;