// src/pages/admin/ManageNewsPage.jsx
import React, { useState, useEffect } from 'react';
import newsService from '../../api/newsService';
import { FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const ManageNewsPage = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const response = await newsService.getNews();
      
      if (Array.isArray(response.data)) {
        setNews(response.data);
      } else {
        console.error("Gözlənilən data formatı massiv deyil!", response.data);
        setNews([]); 
      }
      setError('');
    } catch (err) {
      setError('Xəbərləri yükləmək mümkün olmadı.');
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNews = async (id) => {
    if (window.confirm('Bu xəbəri silməyə əminsiniz?')) {
      try {
        await newsService.deleteNews(id);
        fetchNews();
      } catch (err) {
        setError('Xəbəri silmək mümkün olmadı.');
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Xəbərlərin İdarə Edilməsi</h1>
        <Link to="/admin/news/new" className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600">
          <FiPlus /> Yeni Xəbər
        </Link>
      </div>

      {loading && <p>Yüklənir...</p>}
      {error && <p className="text-red-500">{error}</p>}
      
      {!loading && !error && news.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-4 text-left font-semibold text-slate-600">Başlıq</th>
                <th className="p-4 text-left font-semibold text-slate-600">URL Slug</th> {/* <-- YENİ SÜTUN */}
                <th className="p-4 text-left font-semibold text-slate-600">Kateqoriyalar</th>
                <th className="p-4 text-left font-semibold text-slate-600">Yaradılma Tarixi</th>
                <th className="p-4 text-right font-semibold text-slate-600">Əməliyyatlar</th>
              </tr>
            </thead>
            <tbody>
              {news.map((item, index) => (
                <tr key={item._id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="p-4 font-medium text-slate-800">{item.title}</td>
                  <td className="p-4 text-slate-500 font-mono text-sm">/{item.slug}</td> {/* <-- YENİ SAHƏ */}
                  <td className="p-4 text-slate-600">
                    {Array.isArray(item.categories) && item.categories.length > 0
                      ? item.categories.map(cat => cat.name).join(', ')
                      : '—'
                    }
                  </td>
                  <td className="p-4 text-slate-600">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 flex justify-end gap-4">
                    <Link to={`/admin/news/edit/${item._id}`} className="text-blue-500 hover:text-blue-700"><FiEdit size={20} /></Link>
                    <button onClick={() => handleDeleteNews(item._id)} className="text-red-500 hover:text-red-700"><FiTrash2 size={20} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !loading && <p>Heç bir xəbər tapılmadı. "Yeni Xəbər" düyməsinə basaraq yeni bir xəbər əlavə edə bilərsiniz.</p>
      )}
    </div>
  );
};

export default ManageNewsPage;