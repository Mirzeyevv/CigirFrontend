// src/pages/public/HomePage.jsx

import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-4xl font-bold">Veb-saytın Ana Səhifəsi</h1>
      <p className="mt-4">Bu hissə gələcəkdə hazırlanacaq.</p>
      <Link 
        to="/admin/login" 
        className="mt-8 px-6 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600"
      >
        Admin Panelə Keçid
      </Link>
    </div>
  );
};

export default HomePage;