import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: BASE_URL });

// Courses
export const getCourses = () => api.get('/courses').then(r => r.data);
export const createCourse = (data) => api.post('/courses', data).then(r => r.data);
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data).then(r => r.data);
export const deleteCourse = (id) => api.delete(`/courses/${id}`).then(r => r.data);

// Teachers
export const getTeachers = () => api.get('/teachers').then(r => r.data);
export const createTeacher = (data) => api.post('/teachers', data).then(r => r.data);
export const updateTeacher = (id, data) => api.put(`/teachers/${id}`, data).then(r => r.data);
export const deleteTeacher = (id) => api.delete(`/teachers/${id}`).then(r => r.data);

// Rooms
export const getRooms = () => api.get('/rooms').then(r => r.data);
export const createRoom = (data) => api.post('/rooms', data).then(r => r.data);
export const updateRoom = (id, data) => api.put(`/rooms/${id}`, data).then(r => r.data);
export const deleteRoom = (id) => api.delete(`/rooms/${id}`).then(r => r.data);

// Timetable
export const getTimetable = () => api.get('/timetable').then(r => r.data);
export const generateTimetable = () => api.post('/timetable/generate').then(r => r.data);
export const getHealth = () => api.get('/health').then(r => r.data);
