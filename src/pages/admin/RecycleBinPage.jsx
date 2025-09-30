// src/pages/admin/RecycleBinPage.jsx
import React, { useState, useEffect } from 'react';
import recycleBinService from '../../api/recycleBinService';
import { FiRefreshCw, FiTrash2 } from 'react-icons/fi'; // Həmişəlik silmək üçün ikon

const RecycleBinPage = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDeletedItems();
    }, []);

    const fetchDeletedItems = async () => {
        try {
            setLoading(true);
            const response = await recycleBinService.getDeletedItems();
            if (Array.isArray(response.data)) {
                setItems(response.data);
            }
        } catch (err) {
            setError('Silinmiş elementləri yükləmək mümkün olmadı.');
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (id, type) => {
        if (window.confirm(`Bu "${type}" obyektini bərpa etməyə əminsiniz?`)) {
            try {
                await recycleBinService.restoreItem(id, type);
                
                // Uğurlu cavabdan sonra elementi dərhal siyahıdan çıxarırıq (Optimistic UI)
                setItems(prevItems => prevItems.filter(item => item._id !== id));
            } catch (err) {
                alert('Bərpa zamanı xəta baş verdi.');
            }
        }
    };

    // Hələlik bu funksiyanı əlavə edirik, amma backend-də endpoint yaratmaq lazımdır
    const handlePermanentDelete = async (id, type) => {
        if (window.confirm(`DİQQƏT! Bu "${type}" obyekti həmişəlik silinəcək. Bu əməliyyatı geri qaytarmaq mümkün deyil. Davam etməyə əminsiniz?`)) {
            alert(`"${id}" ID-li elementin həmişəlik silinməsi üçün backend endpoint-i hələ yaradılmayıb.`);
            // try {
            //   await recycleBinService.permanentDelete(id, type);
            //   setItems(prevItems => prevItems.filter(item => item._id !== id));
            // } catch (err) {
            //   alert('Elementi həmişəlik silmək mümkün olmadı.');
            // }
        }
    };


    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Zibil Qabı</h1>

            {loading && <p>Yüklənir...</p>}
            {error && <p className="text-red-500">{error}</p>}

            {!loading && !error && items.length > 0 ? (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full">
                        <thead className="bg-slate-100">
                            <tr>
                                <th className="p-4 text-left font-semibold text-slate-600">Ad / Başlıq</th>
                                <th className="p-4 text-left font-semibold text-slate-600">Növ</th>
                                <th className="p-4 text-left font-semibold text-slate-600">Silinmə Tarixi</th>
                                <th className="p-4 text-right font-semibold text-slate-600">Əməliyyatlar</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item._id} className="border-b border-slate-200 hover:bg-slate-50">
                                    <td className="p-4 font-medium text-slate-800">{item.title || item.name}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full bg-slate-200 text-slate-800`}>
                                            {item.doc_type}
                                        </span>
                                    </td>
                                    <td className="p-4 text-slate-500 text-sm">
                                        {/* "deletedAt" sahəsi yoxdursa və ya səhvdirsə "Tarix yoxdur" göstərir */}
                                        {item.deletedAt ? new Date(item.deletedAt).toLocaleString('az-AZ', { dateStyle: 'medium', timeStyle: 'short' }) : 'Tarix yoxdur'}
                                    </td>
                                    <td className="p-4 flex justify-end gap-4">
                                        <button 
                                            onClick={() => handleRestore(item._id, item.doc_type)} 
                                            className="text-green-600 hover:text-green-800"
                                            title="Bərpa Et"
                                        >
                                            <FiRefreshCw size={20} />
                                        </button>
                                        <button 
                                            onClick={() => handlePermanentDelete(item._id, item.doc_type)} 
                                            className="text-red-600 hover:text-red-800"
                                            title="Həmişəlik Sil"
                                        >
                                            <FiTrash2 size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                !loading && <p>Zibil qabı boşdur.</p>
            )}
        </div>
    );
};

export default RecycleBinPage;