// src/api/recycleBinService.js
import axios from './axios';

const API_URL = '/recycle-bin';

// Bütün silinmiş elementləri gətirir
const getDeletedItems = () => {
  return axios.get(API_URL);
};

// Bir elementi bərpa edir
const restoreItem = (id, type) => {
  return axios.post(`${API_URL}/restore`, { id, type });
};

const recycleBinService = {
  getDeletedItems,
  restoreItem,
};

export default recycleBinService;