// src/pages/admin/ManageProjectsPage.jsx
import React, { useState, useEffect } from 'react';
import projectService from '../../api/projectService';
import { FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const ManageProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectService.getProjects();
      if (Array.isArray(response.data)) {
        setProjects(response.data);
      } else {
        setProjects([]);
      }
      setError('');
    } catch (err) {
      setError('Layihələri yükləmək mümkün olmadı.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (id) => {
    if (window.confirm('Bu layihəni silməyə əminsiniz?')) {
      try {
        await projectService.deleteProject(id);
        fetchProjects(); // Siyahını yenilə
      } catch (err) {
        setError('Layihəni silmək mümkün olmadı.');
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Layihələrin İdarə Edilməsi</h1>
        <Link to="/admin/projects/new" className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600">
          <FiPlus /> Yeni Layihə
        </Link>
      </div>

      {loading && <p>Yüklənir...</p>}
      {error && <p className="text-red-500">{error}</p>}
      
      {!loading && !error && projects.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-4 text-left font-semibold text-slate-600">Başlıq</th>
                <th className="p-4 text-left font-semibold text-slate-600">Status</th>
                <th className="p-4 text-left font-semibold text-slate-600">Yaradılma Tarixi</th>
                <th className="p-4 text-right font-semibold text-slate-600">Əməliyyatlar</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((item, index) => (
                <tr key={item._id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="p-4 font-medium text-slate-800">{item.title}</td>
                  <td className="p-4 text-slate-600">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      item.status === 'Active' ? 'bg-green-100 text-green-800' :
                      item.status === 'Finished' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 flex justify-end gap-4">
                    <Link to={`/admin/projects/edit/${item._id}`} className="text-blue-500 hover:text-blue-700"><FiEdit size={20} /></Link>
                    <button onClick={() => handleDeleteProject(item._id)} className="text-red-500 hover:text-red-700"><FiTrash2 size={20} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !loading && <p>Heç bir layihə tapılmadı. Yeni bir layihə əlavə edə bilərsiniz.</p>
      )}
    </div>
  );
};

export default ManageProjectsPage;