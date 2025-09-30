// src/api/userService.js
import axios from './axios';

const getUsers = () => {
    return axios.get('/users');
};

const createUser = (userData) => {
    // create-user endpointi authRoutes-da olduğu üçün tam yol yazırıq
    return axios.post('/auth/create-user', userData); 
};

const deleteUser = (id) => {
    return axios.delete(`/users/${id}`);
};

const userService = {
    getUsers,
    createUser,
    deleteUser
};

export default userService;