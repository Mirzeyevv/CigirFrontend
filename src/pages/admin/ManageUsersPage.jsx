// src/pages/admin/ManageUsersPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import userService from '../../api/userService';
import { FiTrash2, FiPlus, FiUserPlus } from 'react-icons/fi';

const ManageUsersPage = () => {
    const { user: currentUser } = useAuth(); // Daxil olmuş hazırkı istifadəçinin məlumatları
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal üçün state-lər
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newUser, setNewUser] = useState({ username: '', password: '', role: 'user' });
    const [modalError, setModalError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await userService.getUsers();
            if (Array.isArray(response.data)) {
                setUsers(response.data);
            }
        } catch (err) {
            setError('İstifadəçiləri yükləmək mümkün olmadı.');
        } finally {
            setLoading(false);
        }
    };
    
    const handleOpenModal = () => {
        setNewUser({ username: '', password: '', role: 'user' });
        setModalError('');
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        if (isSaving) return;
        setIsModalOpen(false);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewUser(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveUser = async () => {
        if (!newUser.username || !newUser.password) {
            setModalError('İstifadəçi adı və şifrə boş ola bilməz.');
            return;
        }
        setIsSaving(true);
        setModalError('');
        try {
            await userService.createUser(newUser);
            fetchUsers();
            handleCloseModal();
        } catch (err) {
            setModalError(err.response?.data?.message || 'İstifadəçi yaratmaq mümkün olmadı.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteUser = async (id, username) => {
        if (currentUser.id === id) {
            alert("Öz hesabınızı silə bilməzsiniz!");
            return;
        }
        if (window.confirm(`"${username}" adlı istifadəçini silməyə əminsiniz?`)) {
            try {
                await userService.deleteUser(id);
                fetchUsers();
            } catch (err) {
                setError(err.response?.data?.message || 'İstifadəçini silmək mümkün olmadı.');
            }
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">İstifadəçilərin İdarə Edilməsi</h1>
                <button onClick={handleOpenModal} className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600">
                    <FiUserPlus /> Yeni İstifadəçi
                </button>
            </div>

            {loading && <p>Yüklənir...</p>}
            {error && <p className="text-red-500">{error}</p>}
            
            {!loading && !error && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full">
                        <thead className="bg-slate-100">
                            <tr>
                                <th className="p-4 text-left font-semibold text-slate-600">İstifadəçi Adı</th>
                                <th className="p-4 text-left font-semibold text-slate-600">Rol</th>
                                <th className="p-4 text-left font-semibold text-slate-600">Qeydiyyat Tarixi</th>
                                <th className="p-4 text-right font-semibold text-slate-600">Əməliyyat</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user._id} className="border-b border-slate-200 hover:bg-slate-50">
                                    <td className="p-4 font-medium text-slate-800">{user.username}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="p-4 text-slate-500 text-sm">{new Date(user.createdAt).toLocaleDateString('az-AZ')}</td>
                                    <td className="p-4 text-right">
                                        <button 
                                            onClick={() => handleDeleteUser(user._id, user.username)} 
                                            disabled={currentUser.id === user._id}
                                            className="text-red-500 hover:text-red-700 disabled:text-slate-300 disabled:cursor-not-allowed"
                                        >
                                            <FiTrash2 size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg w-full max-w-md space-y-4">
                        <h2 className="text-2xl font-bold">Yeni İstifadəçi Yarat</h2>
                        {modalError && <p className="text-red-500 text-sm">{modalError}</p>}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">İstifadəçi Adı</label>
                            <input name="username" value={newUser.username} onChange={handleInputChange} className="w-full p-2 border rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Şifrə</label>
                            <input type="password" name="password" value={newUser.password} onChange={handleInputChange} className="w-full p-2 border rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Rol</label>
                            <select name="role" value={newUser.role} onChange={handleInputChange} className="w-full p-2 border rounded-lg bg-white">
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        <div className="flex justify-end gap-4 pt-4">
                            <button onClick={handleCloseModal} disabled={isSaving} className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400">Ləğv Et</button>
                            <button onClick={handleSaveUser} disabled={isSaving} className="px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 disabled:bg-sky-400">
                                {isSaving ? 'Yaradılır...' : 'Yarat'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageUsersPage;