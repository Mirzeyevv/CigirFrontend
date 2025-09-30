// src/pages/admin/EditNewsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import slugify from 'slugify';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Select from 'react-select';
import newsService from '../../api/newsService';
import newsCategoryService from '../../api/newsCategoryService';
import { FiBold, FiItalic, FiCode, FiMessageSquare } from 'react-icons/fi';
import { FaStrikethrough } from 'react-icons/fa';

const MenuBar = ({ editor }) => {
  if (!editor) return null;
  return (
    <div className="flex flex-wrap gap-2 p-2 border-b border-slate-300 bg-slate-50">
      <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={editor.isActive('bold') ? 'bg-slate-300 p-2 rounded' : 'p-2 rounded hover:bg-slate-200'}><FiBold /></button>
      <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={editor.isActive('italic') ? 'bg-slate-300 p-2 rounded' : 'p-2 rounded hover:bg-slate-200'}><FiItalic /></button>
      <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} className={editor.isActive('strike') ? 'bg-slate-300 p-2 rounded' : 'p-2 rounded hover:bg-slate-200'}><FaStrikethrough /></button>
      <button type="button" onClick={() => editor.chain().focus().setParagraph().run()} className={editor.isActive('paragraph') ? 'bg-slate-300 p-2 rounded' : 'p-2 rounded hover:bg-slate-200'}><FiMessageSquare /></button>
    </div>
  );
};

const EditNewsPage = () => {
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [content, setContent] = useState('');
    const [categories, setCategories] = useState([]);
    const [allCategories, setAllCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const navigate = useNavigate();
    const { id } = useParams(); // URL-dən xəbərin ID-sini götürürük

    const editor = useEditor({
        extensions: [StarterKit],
        content: '',
        onUpdate: ({ editor }) => { setContent(editor.getHTML()); },
    });

    // Başlıq dəyişdikdə slug-ı avtomatik yenilə
    useEffect(() => {
        if (title) {
            setSlug(slugify(title, { lower: true, strict: true, locale: 'az' }));
        }
    }, [title]);
    
    // Səhifə yüklənəndə məlumatları gətir
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Eyni anda həm bütün kateqoriyaları, həm də redaktə ediləcək xəbəri çəkirik
                const [catResponse, newsResponse] = await Promise.all([
                    newsCategoryService.getCategories(),
                    newsService.getNewsById(id)
                ]);

                // Bütün kateqoriyaları formatlayıb state-ə yazırıq
                if (Array.isArray(catResponse.data)) {
                    const categoryOptions = catResponse.data.map(cat => ({ value: cat._id, label: cat.name }));
                    setAllCategories(categoryOptions);
                }

                // Xəbər məlumatları ilə state-ləri doldururuq
                const newsData = newsResponse.data.data.news;
                setTitle(newsData.title);
                setSlug(newsData.slug);
                setContent(newsData.content);
                if (editor && !editor.isDestroyed) {
                    editor.commands.setContent(newsData.content);
                }
                if (Array.isArray(newsData.categories)) {
                    const currentCategories = newsData.categories.map(cat => ({ value: cat._id, label: cat.name }));
                    setCategories(currentCategories);
                }

            } catch (err) {
                setError('Məlumatları yükləmək mümkün olmadı.');
            }
        };

        if (id && editor) {
            fetchData();
        }
    }, [id, editor]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const updateData = {
            title,
            slug,
            content,
            categories: categories.map(cat => cat.value) // Yalnız ID-ləri göndəririk
        };

        try {
            await newsService.updateNews(id, updateData);
            navigate('/admin/news');
        } catch (err) {
            setError(err.response?.data?.message || 'Yeniləmə zamanı xəta baş verdi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Xəbəri Redaktə Et</h1>
                <button onClick={() => navigate('/admin/news')} className="px-4 py-2 bg-slate-500 text-white rounded-lg hover:bg-slate-600">
                    Geri Qayıt
                </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 bg-white rounded-lg shadow space-y-6">
                 {error && <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Başlıq</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">URL Slug</label>
                    <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Məzmun</label>
                    <div className="border border-slate-300 rounded-lg">
                        <MenuBar editor={editor} />
                        <EditorContent editor={editor} className="p-4 min-h-[150px]" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Kateqoriyalar</label>
                    <Select isMulti options={allCategories} value={categories} onChange={setCategories} />
                </div>
                
                {/* Qeyd: Şəkil yeniləmə məntiqi daha mürəkkəb olduğu üçün hələlik əlavə edilməyib */}

                <div className="text-right">
                    <button type="submit" disabled={loading} className="px-6 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600">
                        {loading ? 'Yenilənir...' : 'Dəyişiklikləri Yadda Saxla'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditNewsPage;