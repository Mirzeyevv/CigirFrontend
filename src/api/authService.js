// src/api/authService.js
import axios from './axios';

const API_URL = '/auth';

const login = async (username, password) => {
  try {
    const response = await axios.post(`${API_URL}/login`, {
      username,
      password,
    });
    if (response.data.token) {
      localStorage.setItem('userToken', response.data.token);
      localStorage.setItem('userData', JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    if (error.response) {
      throw error.response.data.message || 'Giriş uğursuz oldu.';
    } else if (error.request) {
      throw 'Serverə qoşulmaq mümkün olmadı. İnternet bağlantınızı yoxlayın.';
    } else {
      throw 'Gözlənilməz xəta baş verdi.';
    }
  }
};

// --- DƏYİŞİKLİK BURADADIR ---
const logout = async () => {
    try {
        // Əvvəlcə backend-ə logout sorğusu göndəririk ki, log qeydi yaransın
        await axios.post(`${API_URL}/logout`);
    } catch (error) {
        // Əgər sorğu uğursuz olsa belə, istifadəçini sistemdən çıxarmalıyıq.
        console.error("Logout sorğusu uğursuz oldu:", error);
    } finally {
        // Hər bir halda brauzerin yaddaşını təmizləyirik.
        localStorage.removeItem('userToken');
        localStorage.removeItem('userData');
    }
};

const authService = {
  login,
  logout,
};

export default authService;