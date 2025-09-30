// src/pages/admin/AddNewsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import slugify from 'slugify'; // Slug yaratmaq üçün
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Select from 'react-select';
import newsService from '../../api/newsService';
import newsCategoryService from '../../api/newsCategoryService';
// İkonlar
import { FiBold, FiItalic, FiCode, FiMessageSquare } from 'react-icons/fi';
import { FaStrikethrough } from 'react-icons/fa';

// Toolbar üçün köməkçi komponent (Əsas komponentdən kənarda təyin olunur)
const MenuBar = ({ editor }) => {
  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2 p-2 border-b border-slate-300 bg-slate-50">
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        className={editor.isActive('bold') ? 'bg-slate-300 p-2 rounded' : 'p-2 rounded hover:bg-slate-200'}
      >
        <FiBold />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        className={editor.isActive('italic') ? 'bg-slate-300 p-2 rounded' : 'p-2 rounded hover:bg-slate-200'}
      >
        <FiItalic />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        className={editor.isActive('strike') ? 'bg-slate-300 p-2 rounded' : 'p-2 rounded hover:bg-slate-200'}
      >
        <FaStrikethrough />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().setParagraph().run()}
        className={editor.isActive('paragraph') ? 'bg-slate-300 p-2 rounded' : 'p-2 rounded hover:bg-slate-200'}
      >
        <FiMessageSquare />
      </button>
    </div>
  );
};


const AddNewsPage = () => {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState(''); // <-- YENİ STATE: Slug üçün
  const [content, setContent] = useState('');
  const [coverPhoto, setCoverPhoto] = useState(null);
  const [images, setImages] = useState([]);
  const [video, setVideo] = useState('');
  const [categories, setCategories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Tiptap editor instansını yaradırıq
  const editor = useEditor({
    extensions: [StarterKit],
    content: '',
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
    },
  });

  // --- YENİ useEffect: Başlıq dəyişdikcə slug-ı avtomatik yarat ---
  useEffect(() => {
    // Başlıq varsa, ondan slug yarat
    if (title) {
      setSlug(slugify(title, { lower: true, strict: true, locale: 'az' }));
    } else {
      setSlug(''); // Başlıq boşalanda slug-ı da boşalt
    }
  }, [title]);
  
  // Kateqoriyaları API-dən çəkirik
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await newsCategoryService.getCategories();
        let categoriesData = [];

        if (Array.isArray(response.data)) {
          categoriesData = response.data;
        } else if (response.data && response.data.data && Array.isArray(response.data.data.categories)) {
          categoriesData = response.data.data.categories;
        } else {
          throw new Error("API-dan gələn kateqoriya cavabı gözlənilən formatda deyil.");
        }

        const categoryOptions = categoriesData.map(cat => ({
          value: cat._id,
          label: cat.name
        }));
        setAllCategories(categoryOptions);

      } catch (err) {
        setError('Kateqoriyaları yükləmək mümkün olmadı.');
        console.error(err);
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !slug || !content || content === '<p></p>' || !coverPhoto || categories.length === 0) {
      setError('Başlıq, URL Slug, məzmun, əsas şəkil və ən az bir kateqoriya daxil edilməlidir.');
      return;
    }
    
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('slug', slug); // <-- SLUG-I FORMDATA-YA ƏLAVƏ EDİRİK
    formData.append('content', content);
    formData.append('coverPhoto', coverPhoto);
    formData.append('video', video);
    
    // Seçilmiş kateqoriyaların ID-lərini göndəririk
    categories.forEach(cat => formData.append('categories', cat.value));
    
    // Əlavə şəkilləri göndəririk (əgər varsa)
    if (images && images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i]);
      }
    }

    try {
      await newsService.createNews(formData);
      navigate('/admin/news'); // Uğurlu olarsa, xəbər siyahısına qayıt
    } catch (err) {
      // Backend-dən gələn xəta mesajını göstərək
      const errorMessage = err.response?.data?.message || 'Xəbəri yaratmaq mümkün olmadı. Server xətası.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Yeni Xəbər Əlavə Et</h1>
        <button onClick={() => navigate('/admin/news')} className="px-4 py-2 bg-slate-500 text-white rounded-lg hover:bg-slate-600">
          Geri Qayıt
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 bg-white rounded-lg shadow space-y-6">
        {error && <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Başlıq</label>
          <input 
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg"
          />
        </div>

        {/* --- YENİ İNPUT: URL SLUG SAHƏSİ --- */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">URL Slug</label>
          <input 
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)} // Əl ilə dəyişməyə imkan verir
            className="w-full p-2 border border-slate-300 rounded-lg bg-slate-50"
            placeholder="Avtomatik yaranacaq və ya daxil edin"
          />
          <p className="text-xs text-slate-500 mt-1">Bu, xəbərin unikal URL-i olacaq. (Məsələn: `yeni-xeberin-adi`)</p>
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
          <Select
            isMulti
            options={allCategories}
            onChange={setCategories}
            placeholder="Kateqoriyaları seçin..."
            noOptionsMessage={() => 'Yüklənəcək kateqoriya tapılmadı'}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Əsas Şəkil (Cover)</label>
          <input 
            type="file"
            onChange={(e) => setCoverPhoto(e.target.files[0])}
            className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Əlavə Şəkillər (Gallery)</label>
          <input 
            type="file"
            multiple
            onChange={(e) => setImages(e.target.files)}
            className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Video Linki (YouTube)</label>
          <input 
            type="text"
            value={video}
            onChange={(e) => setVideo(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg"
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>

        <div className="text-right">
          <button 
            type="submit" 
            disabled={loading}
            className="px-6 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 disabled:bg-slate-400"
          >
            {loading ? 'Yaradılır...' : 'Xəbəri Yarat'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddNewsPage;