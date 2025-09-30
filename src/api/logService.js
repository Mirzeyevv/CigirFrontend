// src/api/logService.js
import axios from './axios';

const API_URL = '/logs';

const getLogs = () => {
  return axios.get(API_URL);
};

const logService = {
  getLogs,
};

export default logService;