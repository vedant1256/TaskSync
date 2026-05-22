import axios from 'axios';

const API = axios.create({
    // Vite uses import.meta.env to read environment variables
    // If VITE_API_URL exists (production), use it. Otherwise, use localhost (development).
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// Automatically attach the token to every request
API.interceptors.request.use((req) => {
    if (localStorage.getItem('token')) {
        req.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
    }
    return req;
});

export default API;