// src/api/newsService.js
import axios from './axios'; // Mərkəzi axios konfiqurasiyamızı istifadə edirik

const API_URL = '/news';

// Bütün xəbərləri gətirir
const getNews = () => {
  return axios.get(API_URL);
};

// Tək bir xəbəri ID-si ilə gətirir
const getNewsById = (id) => {
  return axios.get(`${API_URL}/${id}`);
};

// Yeni xəbər yaradır (formData ilə, şəkil yükləmək üçün)
const createNews = (formData) => {
  return axios.post(API_URL, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Mövcud xəbəri yeniləyir
const updateNews = (id, formData) => {
  return axios.patch(`${API_URL}/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Xəbəri silir
const deleteNews = (id) => {
  return axios.delete(`${API_URL}/${id}`);
};

const newsService = {
  getNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
};

export default newsService;