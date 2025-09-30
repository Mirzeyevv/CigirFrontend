// src/pages/admin/LogsPage.jsx
import React, { useState, useEffect } from 'react';
import logService from '../../api/logService';

const LogsPage = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                setLoading(true);
                const response = await logService.getLogs();
                if (Array.isArray(response.data)) {
                    setLogs(response.data);
                }
            } catch (err) {
                setError('Logları yükləmək mümkün olmadı.');
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, []);

    // Texniki adları anlaşıqlı dilə çevirmək üçün lüğət
    const translations = {
        NewsCategory: 'Xəbər Kateqoriyası',
        ProjectCategory: 'Layihə Kateqoriyası',
        News: 'Xəbər',
        Project: 'Layihə',
        User: 'İstifadəçi',
        
        CREATE: 'yaratdı',
        UPDATE: 'yenilədi',
        DELETE: 'sildi',
        RESTORE: 'bərpa etdi',
        LOGIN: 'sistemə daxil oldu',
        LOGOUT: 'sistemdən çıxış etdi',
    };

    // Hər bir log üçün təsvir yaradan funksiya
    const generateLogDescription = (log) => {
        const user = log.user?.username || 'Naməlum';
        const action = translations[log.action] || log.action;
        const entity = translations[log.entity] || log.entity;
        
        // Detallardakı adı, başlığı və ya istifadəçi adını tapırıq
        const itemName = log.details?.name || log.details?.title || log.details?.username || '';
        const itemText = itemName ? <span className="font-bold text-sky-600">"{itemName}"</span> : '';

        switch (log.action) {
            case 'LOGIN':
            case 'LOGOUT':
                return <>{user} <span className="font-semibold">{action}</span>.</>;
            
            case 'CREATE':
                return <>{user} yeni bir <span className="font-semibold">{entity}</span> {action}: {itemText}</>;
            
            case 'DELETE':
                const deletedItemText = itemName ? <span className="font-bold text-red-600">"{itemName}"</span> : '';
                return <>{user} <span className="font-semibold">{entity}</span> adlı obyekti {action}: {deletedItemText}</>;

            case 'RESTORE':
                const restoredItemText = itemName ? <span className="font-bold text-green-600">"{itemName}"</span> : '';
                return <>{user} <span className="font-semibold">{entity}</span> adlı obyekti {action}: {restoredItemText}</>;

            case 'UPDATE':
                if (log.details && log.details.from && log.details.to) {
                    const changes = Object.keys(log.details.to).map(key => {
                        // `updatedAt` və `updatedBy` kimi texniki sahələri göstərmirik
                        if (key === 'updatedAt' || key === 'updatedBy') return null;
                        return (
                            <span key={key} className="italic block ml-4">
                                • "{key}" sahəsini <span className="line-through text-red-500">"{String(log.details.from[key])}"</span> dəyərindən <span className="text-green-600 font-semibold">"{String(log.details.to[key])}"</span> dəyərinə dəyişdi.
                            </span>
                        );
                    }).filter(Boolean);
                    
                    const mainItemText = log.details.to?.name || log.details.to?.title ? <span className="font-bold text-sky-600">"{log.details.to.name || log.details.to.title}"</span> : itemText;
                    
                    return <>{user} <span className="font-semibold">{entity}</span> obyektini {action}: {mainItemText} {changes.length > 0 && <div>{changes}</div>}</>;
                }
                return <>{user} bir <span className="font-semibold">{entity}</span> {action}: {itemText}</>;

            default:
                return `${user} ${entity} üzərində ${action} əməliyyatı etdi.`;
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Sistem Logları</h1>

            {loading && <p>Yüklənir...</p>}
            {error && <p className="text-red-500">{error}</p>}

            {!loading && !error && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full">
                        <thead className="bg-slate-100">
                            <tr>
                                <th className="p-4 text-left font-semibold text-slate-600 w-1/6">İstifadəçi</th>
                                <th className="p-4 text-left font-semibold text-slate-600 w-3/6">Əməliyyat Təsviri</th>
                                <th className="p-4 text-left font-semibold text-slate-600 w-2/6">Tarix</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((log) => (
                                <tr key={log._id} className="border-b border-slate-200 hover:bg-slate-50">
                                    <td className="p-4 font-medium text-slate-800 align-top">{log.user?.username || 'Silinmiş İstifadəçi'}</td>
                                    <td className="p-4 text-slate-700 align-top text-sm">{generateLogDescription(log)}</td>
                                    <td className="p-4 text-slate-500 text-sm align-top">
                                        {new Date(log.timestamp).toLocaleString('az-AZ', { dateStyle: 'medium', timeStyle: 'short' })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default LogsPage;