// src/api/newsCategoryService.js
import axios from './axios'; // <-- Dəyişdirilmiş axios instansını import edirik

const API_URL = '/news-categories';

const getCategories = () => {
  return axios.get(API_URL);
};

const createCategory = (name) => {
  return axios.post(API_URL, { name });
};

const updateCategory = (id, name) => {
  return axios.patch(`${API_URL}/${id}`, { name });
};

const deleteCategory = (id) => {
  return axios.delete(`${API_URL}/${id}`);
};

const newsCategoryService = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};

export default newsCategoryService;