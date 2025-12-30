import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.token = token;
  }
  return config;
});

// Helper to get email from localStorage
const getEmail = () => {
  return localStorage.getItem('email') || '';
};

export const authAPI = {
  login: (email, password) => {
    // Normalize email: trim and lowercase
    const normalizedEmail = email ? email.trim().toLowerCase() : email;
    return api.post('/auth/login', { email: normalizedEmail, password });
  },
  
  signup: (email, password, role) => {
    // Normalize email: trim and lowercase
    const normalizedEmail = email ? email.trim().toLowerCase() : email;
    return api.post('/auth/signup', { email: normalizedEmail, password, role });
  },
};

export const coursesAPI = {
  // Public route - get all active courses
  getAllActiveCourses: () => 
    api.get('/courses/all-active_courses'),
  
  // Student routes
  registerToCourse: (courseId, email, name, mobileNo) => 
    api.post('/student/register-to-course', { 
      course_id: courseId, 
      email, 
      name, 
      mobile_no: mobileNo 
    }),
  
  getMyCourses: (email) => 
    api.get('/student/my-courses', { params: { email: email || getEmail() } }),
  
  getMyCoursesWithVideos: (email) => 
    api.get('/student/my-course-videos', { params: { email: email || getEmail() } }),
  
  changePassword: (email, newPassword, confirmPassword) => 
    api.put('/student/change-password', { 
      email: email || getEmail(),
      newPassword, 
      confirmpassword: confirmPassword 
    }),
};

export const adminAPI = {
  // Courses
  getAllCourses: (startDate, endDate) => 
    api.get('/admin/all-courses', { params: { start_date: startDate, end_date: endDate } }),
  
  addCourse: (courseName, description, fees, startDate, endDate, videoExpireDays) => 
    api.post('/admin/addCourse', { 
      course_name: courseName, 
      description, 
      fees, 
      start_date: startDate, 
      end_date: endDate, 
      video_expire_days: videoExpireDays 
    }),
  
  updateCourse: (courseId, courseName, description, fees, startDate, endDate, videoExpireDays) => 
    api.put(`/admin/update/${courseId}`, { 
      course_name: courseName, 
      description, 
      fees, 
      start_date: startDate, 
      end_date: endDate, 
      video_expire_days: videoExpireDays 
    }),
  
  deleteCourse: (courseId) => 
    api.delete(`/admin/delete/${courseId}`),
  
  // Videos
  getAllVideos: (courseId) => 
    api.get('/videos/all-videos', { params: { courseId } }),
  
  addVideo: (courseId, title, description, youtubeURL) => 
    api.post('/videos/add', { 
      courseId, 
      title, 
      description, 
      youtubeURL 
    }),
  
  updateVideo: (videoId, courseId, title, description, youtubeURL) => 
    api.put(`/videos/update/${videoId}`, { 
      courseId, 
      title, 
      description, 
      youtubeURL 
    }),
  
  deleteVideo: (videoId) => 
    api.delete(`/videos/delete/${videoId}`),
  
  // Students
  getEnrolledStudents: (courseId) => 
    api.get('/admin/enrolled-students', { params: { course_id: courseId } }),
};

export default api;
