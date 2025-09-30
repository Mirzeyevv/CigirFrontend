// src/pages/admin/EditProjectPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import slugify from 'slugify';
import Select from 'react-select';
import projectService from '../../api/projectService';
import projectCategoryService from '../../api/projectCategoryService';

const EditProjectPage = () => {
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        slogan: '',
        shortDescription: '',
        goal: '',
        coverPhoto: '',
        video: '',
        status: 'Planning',
    });
    const [images, setImages] = useState('');
    const [categories, setCategories] = useState([]);
    const [allCategories, setAllCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const navigate = useNavigate();
    const { id } = useParams(); // URL-dən layihənin ID-sini götürürük

    // Formdakı dəyişiklikləri idarə edir
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Başlıq dəyişdikcə slug-ı avtomatik yenilə
    useEffect(() => {
        if (formData.title) {
            const newSlug = slugify(formData.title, { lower: true, strict: true, locale: 'az' });
            setFormData(prev => ({ ...prev, slug: newSlug }));
        }
    }, [formData.title]);
    
    // Səhifə yüklənəndə məlumatları gətir
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Eyni anda həm bütün kateqoriyaları, həm də layihəni çəkirik
                const [catResponse, projectResponse] = await Promise.all([
                    projectCategoryService.getCategories(),
                    projectService.getProjectById(id)
                ]);

                // Bütün kateqoriyaları formatlayıb state-ə yazırıq
                if (Array.isArray(catResponse.data)) {
                    const categoryOptions = catResponse.data.map(cat => ({ value: cat._id, label: cat.name }));
                    setAllCategories(categoryOptions);
                }

                // Layihə məlumatları ilə state-ləri doldururuq
                const projectData = projectResponse.data.data.project;
                setFormData({
                    title: projectData.title,
                    slug: projectData.slug,
                    slogan: projectData.slogan || '',
                    shortDescription: projectData.shortDescription,
                    goal: projectData.goal,
                    coverPhoto: projectData.coverPhoto,
                    video: projectData.video || '',
                    status: projectData.status,
                });
                setImages(Array.isArray(projectData.images) ? projectData.images.join('\n') : '');
                
                if (Array.isArray(projectData.categories)) {
                    const currentCategories = projectData.categories.map(cat => ({ value: cat._id, label: cat.name }));
                    setCategories(currentCategories);
                }

            } catch (err) {
                setError('Məlumatları yükləmək mümkün olmadı.');
            }
        };

        fetchData();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const projectData = {
            ...formData,
            categories: categories.map(cat => cat.value),
            images: images.split(/[\n,]+/).map(url => url.trim()).filter(url => url)
        };

        try {
            await projectService.updateProject(id, projectData);
            navigate('/admin/projects');
        } catch (err) {
            setError(err.response?.data?.message || 'Yeniləmə zamanı xəta baş verdi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Layihəni Redaktə Et</h1>
                <button onClick={() => navigate('/admin/projects')} className="px-4 py-2 bg-slate-500 text-white rounded-lg hover:bg-slate-600">
                    Geri Qayıt
                </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 bg-white rounded-lg shadow space-y-6">
                 {error && <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}
                
                {/* Formun məzmunu AddProjectPage ilə eynidir, sadəcə "value" artıq doldurulmuş gəlir */}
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
                        <Select isMulti options={allCategories} value={categories} onChange={setCategories} />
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
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Əlavə Şəkillər Linkləri (Hər linki yeni sətirdən yazın)</label>
                    <textarea value={images} onChange={(e) => setImages(e.target.value)} rows="3" className="w-full p-2 border border-slate-300 rounded-lg font-mono text-sm"></textarea>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Video Linki (YouTube, Vimeo, etc.)</label>
                    <input name="video" value={formData.video} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg"/>
                </div>

                <div className="text-right">
                    <button type="submit" disabled={loading} className="px-6 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600">
                        {loading ? 'Yenilənir...' : 'Dəyişiklikləri Yadda Saxla'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditProjectPage;