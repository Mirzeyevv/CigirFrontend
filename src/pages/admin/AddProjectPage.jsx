// src/pages/admin/AddProjectPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import slugify from 'slugify';
import Select from 'react-select';
import projectService from '../../api/projectService';
import projectCategoryService from '../../api/projectCategoryService';

const AddProjectPage = () => {
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        slogan: '',
        shortDescription: '',
        goal: '',
        coverPhoto: '',
        video: '', // Video linki üçün state
        status: 'Planning',
    });
    const [images, setImages] = useState(''); // Əlavə şəkillər üçün state
    const [categories, setCategories] = useState([]);
    const [allCategories, setAllCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Formdakı dəyişiklikləri idarə edən funksiya
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Başlıq dəyişdikcə slug-ı avtomatik yarat
    useEffect(() => {
        if (formData.title) {
            const newSlug = slugify(formData.title, { lower: true, strict: true, locale: 'az' });
            setFormData(prev => ({ ...prev, slug: newSlug }));
        } else {
            setFormData(prev => ({...prev, slug: ''}));
        }
    }, [formData.title]);

    // Layihə kateqoriyalarını yüklə
    useEffect(() => {
        projectCategoryService.getCategories()
            .then(response => {
                if (Array.isArray(response.data)) {
                    const categoryOptions = response.data.map(cat => ({ value: cat._id, label: cat.name }));
                    setAllCategories(categoryOptions);
                }
            })
            .catch(() => setError('Layihə kateqoriyalarını yükləmək mümkün olmadı.'));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.slug || !formData.shortDescription || !formData.goal || !formData.coverPhoto || categories.length === 0) {
            setError('Ulduzlu sahələr doldurulmalıdır: Başlıq, Slug, Qısa Təsvir, Məqsəd, Əsas Şəkil və Kateqoriya.');
            return;
        }
        
        setLoading(true);
        setError('');

        const projectData = {
            ...formData,
            categories: categories.map(cat => cat.value),
            // "images" sahəsini vergül və ya yeni sətirlərlə ayrılmış linklərdən massivə çeviririk
            images: images.split(/[\n,]+/).map(url => url.trim()).filter(url => url)
        };

        try {
            await projectService.createProject(projectData);
            navigate('/admin/projects');
        } catch (err) {
            setError(err.response?.data?.message || 'Layihəni yaratmaq mümkün olmadı.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Yeni Layihə Əlavə Et</h1>
                <button onClick={() => navigate('/admin/projects')} className="px-4 py-2 bg-slate-500 text-white rounded-lg hover:bg-slate-600">
                    Geri Qayıt
                </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 bg-white rounded-lg shadow space-y-6">
                {error && <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Layihənin Adı (Title) *</label>
                        <input name="title" value={formData.title} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">URL Slug *</label>
                        <input name="slug" value={formData.slug} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Slogan</label>
                    <input name="slogan" value={formData.slogan} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg" />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Qısa Təsvir (Short Description) *</label>
                    <textarea name="shortDescription" value={formData.shortDescription} onChange={handleChange} rows="3" className="w-full p-2 border border-slate-300 rounded-lg"></textarea>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Məqsəd (Goal) *</label>
                    <textarea name="goal" value={formData.goal} onChange={handleChange} rows="5" className="w-full p-2 border border-slate-300 rounded-lg"></textarea>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Kateqoriyalar *</label>
                        <Select isMulti options={allCategories} onChange={setCategories} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                        <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg bg-white">
                            <option value="Planning">Planlaşdırılır</option>
                            <option value="Active">Aktiv</option>
                            <option value="Finished">Bitmiş</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Əsas Şəkil Linki (Cover Photo URL) *</label>
                    <input name="coverPhoto" value={formData.coverPhoto} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg" placeholder="https://fayl-serveri.az/sekil.jpg"/>
                </div>

                {/* --- YENİ ƏLAVƏ EDİLMİŞ SAHƏLƏR --- */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Əlavə Şəkillər Linkləri (Hər linki yeni sətirdən yazın)</label>
                    <textarea 
                        value={images} 
                        onChange={(e) => setImages(e.target.value)} 
                        rows="3" 
                        className="w-full p-2 border border-slate-300 rounded-lg font-mono text-sm"
                        placeholder="https://.../sekil1.jpg&#10;https://.../sekil2.jpg"
                    ></textarea>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Video Linki (YouTube, Vimeo, etc.)</label>
                    <input name="video" value={formData.video} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg" placeholder="https://www.youtube.com/watch?v=..."/>
                </div>
                {/* --- YENİ SAHƏLƏRİN SONU --- */}

                <div className="text-right">
                    <button type="submit" disabled={loading} className="px-6 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 disabled:bg-slate-400">
                        {loading ? 'Yaradılır...' : 'Layihəni Yarat'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddProjectPage;