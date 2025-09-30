// src/pages/admin/ManageNewsCategoriesPage.jsx
import React, { useState, useEffect } from 'react';
import newsCategoryService from '../../api/newsCategoryService';
import { FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';

const ManageNewsCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState({ id: null, name: '' });
  const [modalError, setModalError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await newsCategoryService.getCategories();
      
      console.log("API-dan gelen kateqoriya cavabı:", response.data);

      // --- ƏSAS DƏQİQ DÜZƏLİŞ BURADADIR ---
      // Backend-dən gələn cavabın birbaşa özünün massiv olduğunu yoxlayırıq.
      // Əgər backend-i gələcəkdə dəyişsən belə, bu kod daha etibarlı işləyəcək.
      if (Array.isArray(response.data)) {
        setCategories(response.data);
      } 
      // Bəzi hallarda backend { data: { categories: [...] } } formatında göndərə bilər. Onu da yoxlayırıq.
      else if (response.data && response.data.data && Array.isArray(response.data.data.categories)) {
        setCategories(response.data.data.categories);
      }
      else {
        // Əgər heç biri deyilsə, deməli cavab formatı qeyri-adidir, siyahını boş saxlayırıq.
        console.error("Gelen data gozlenilen formatda deyil!", response.data);
        setCategories([]);
      }

      setError('');
    } catch (err) {
      setError('Kateqoriyaları yükləmək mümkün olmadı.');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (category = { id: null, name: '' }) => {
    setCurrentCategory(category);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
  };

  const handleSaveCategory = async () => {
    if (!currentCategory.name.trim()) {
      setModalError('Kateqoriya adı boş ola bilməz.');
      return;
    }
    
    setIsSaving(true);
    setModalError('');

    try {
      if (currentCategory.id) {
        await newsCategoryService.updateCategory(currentCategory.id, currentCategory.name);
      } else {
        await newsCategoryService.createCategory(currentCategory.name);
      }
      fetchCategories();
      handleCloseModal();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Gözlənilməz xəta baş verdi.';
      if (errorMsg.includes('duplicate key')) {
        setModalError(`"${currentCategory.name}" adlı kateqoriya artıq mövcuddur.`);
      } else {
        setModalError(errorMsg);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (window.confirm('Bu kateqoriyanı silməyə əminsiniz?')) {
      try {
        await newsCategoryService.deleteCategory(id);
        fetchCategories();
      } catch (err) {
        setError('Kateqoriyanı silmək mümkün olmadı.');
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Xəbər Kateqoriyaları</h1>
        <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600">
          <FiPlus /> Yeni Kateqoriya
        </button>
      </div>

      {loading && <p>Yüklənir...</p>}
      {error && <p className="text-red-500">{error}</p>}
      
      {!loading && !error && categories.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-4 text-left font-semibold text-slate-600">Ad</th>
                <th className="p-4 text-right font-semibold text-slate-600">Əməliyyatlar</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat, index) => (
                <tr key={cat._id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="p-4">{cat.name}</td>
                  <td className="p-4 flex justify-end gap-4">
                    <button onClick={() => handleOpenModal({ id: cat._id, name: cat.name })} className="text-blue-500 hover:text-blue-700"><FiEdit size={20} /></button>
                    <button onClick={() => handleDeleteCategory(cat._id)} className="text-red-500 hover:text-red-700"><FiTrash2 size={20} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
         !loading && <p>Heç bir kateqoriya tapılmadı. Yeni bir kateqoriya əlavə edə bilərsiniz.</p>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">{currentCategory.id ? 'Kateqoriyanı Redaktə Et' : 'Yeni Kateqoriya Yarat'}</h2>
            <input 
              type="text"
              value={currentCategory.name}
              onChange={(e) => setCurrentCategory({ ...currentCategory, name: e.target.value })}
              className="w-full p-2 border rounded-lg"
              placeholder="Kateqoriya adı"
              disabled={isSaving}
            />
            {modalError && <p className="text-red-500 mt-2">{modalError}</p>}
            <div className="flex justify-end gap-4 mt-6">
              <button onClick={handleCloseModal} disabled={isSaving} className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400 disabled:bg-gray-200">Ləğv Et</button>
              <button onClick={handleSaveCategory} disabled={isSaving} className="px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 disabled:bg-sky-400">
                {isSaving ? 'Yadda saxlanılır...' : 'Yadda Saxla'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageNewsCategoriesPage;