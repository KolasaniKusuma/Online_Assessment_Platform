// actions/resultActions.js
import axios from 'axios';

// Axios instance
const API = axios.create({
    baseURL: process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000/api/result'
});

// Add interceptor for token and headers
API.interceptors.request.use(
    (req) => {
        const token = localStorage.getItem('token');
        if (token) {
            req.headers['Content-Type'] = 'application/json';
            req.headers['Authorization'] = `Bearer ${token}`;
        }
        return req;
    },
    (error) => Promise.reject(error)
);

// Get a single student's result
export const getStudentResult = (id) => async (dispatch) => {
    try {
        const { data } = await API.get(`/${id}`);
        dispatch({
            type: 'GET_RESULT_SUCCESS',
            payload: data,
        });
    } catch (error) {
        dispatch({
            type: 'GET_RESULT_FAIL',
            payload: error.response?.data?.message || error.message,
        });
        console.error('Error fetching result:', error);
    }
};
