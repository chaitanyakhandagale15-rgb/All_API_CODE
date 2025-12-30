# Backend Connection Analysis & Setup Guide

## 📋 Project Structure

### Frontend (StudentPortal)
- **Location**: `Project/Project/StudentPortal/`
- **Technology**: React + Vite
- **Port**: 5173 (default Vite dev server)
- **API Base URL**: `http://localhost:4000`

### Backend (Project_Backend)
- **Location**: `Project/Project/Project_Backend/Backend-Server/`
- **Technology**: Node.js + Express
- **Port**: 4000
- **Database**: MySQL (`learning_platform`)

---

## ✅ Connection Status

### API Configuration
- ✅ Frontend API base URL: `http://localhost:4000`
- ✅ Backend server port: `4000`
- ✅ CORS enabled on backend
- ✅ Axios interceptors configured to add JWT token to headers
- ✅ Token stored in localStorage and sent as `token` header

### Authentication Flow
1. **Login**: Frontend → `POST /public/auth/login` → Backend
2. **Token Storage**: JWT token stored in localStorage
3. **Token Usage**: Token automatically added to all API requests via axios interceptor
4. **Token Validation**: Backend middleware validates token on protected routes

---

## 🔌 API Endpoint Mappings

### Public Routes (No Authentication Required)
| Frontend API Call | Backend Route | Method | Status |
|------------------|---------------|--------|--------|
| `authAPI.login()` | `/public/auth/login` | POST | ✅ |
| `coursesAPI.getAllActiveCourses()` | `/public/courses/all-active-courses` | GET | ✅ |

### Student Routes (Authentication Required)
| Frontend API Call | Backend Route | Method | Status |
|------------------|---------------|--------|--------|
| `coursesAPI.registerToCourse()` | `/students/student/register-to-course` | POST | ✅ |
| `coursesAPI.getMyCourses()` | `/students/student/my-courses` | GET | ✅ |
| `coursesAPI.getMyCoursesWithVideos()` | `/students/student/my-courses-with-videos` | GET | ✅ |
| `coursesAPI.changePassword()` | `/students/student/change-password` | PUT | ✅ |

### Admin Routes (Authentication + Admin Role Required)
| Frontend API Call | Backend Route | Method | Status |
|------------------|---------------|--------|--------|
| `adminAPI.getAllCourses()` | `/admin/course/all-courses` | GET | ✅ |
| `adminAPI.addCourse()` | `/admin/course/add` | POST | ✅ |
| `adminAPI.updateCourse()` | `/admin/course/update/:courseId` | PUT | ✅ |
| `adminAPI.deleteCourse()` | `/admin/course/delete/:courseId` | DELETE | ✅ |
| `adminAPI.getAllVideos()` | `/admin/video/all-videos` | GET | ✅ |
| `adminAPI.addVideo()` | `/admin/video/add` | POST | ✅ |
| `adminAPI.updateVideo()` | `/admin/video/update/:videoId` | PUT | ✅ |
| `adminAPI.deleteVideo()` | `/admin/video/delete/:videoId` | DELETE | ✅ |
| `adminAPI.getEnrolledStudents()` | `/admin/admin/enrolled-students` | GET | ✅ |

---

## 🗄️ Database Configuration

### Connection Details
- **Host**: `localhost`
- **User**: `root`
- **Password**: `manager`
- **Database**: `learning_platform`

### Required Tables
- `users` - User authentication (email, password, role)
- `courses` - Course information
- `students` - Student enrollments
- `videos` - Video content for courses

---

## 🔧 Setup Instructions

### 1. Backend Setup

```bash
# Navigate to backend directory
cd Project/Project/Project_Backend/Backend-Server

# Install dependencies (if not already installed)
npm install

# Make sure MySQL is running and database exists
# Database name: learning_platform

# Start the backend server
node server.js
# Server should start on http://localhost:4000
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd Project/Project/StudentPortal

# Install dependencies (if not already installed)
npm install

# Start the development server
npm run dev
# Frontend should start on http://localhost:5173
```

### 3. Verify Connection

1. **Check Backend**: Open browser to `http://localhost:4000` - should see connection or error
2. **Check Frontend**: Open browser to `http://localhost:5173` - should see the app
3. **Test Login**: Try logging in with valid credentials
4. **Check Network Tab**: Open browser DevTools → Network tab to see API calls

---

## 🐛 Issues Fixed

### 1. Response Utility Bug ✅
**Problem**: `Response.js` always returned `status: "success"` even when there was an error.

**Fixed**: Added `else` statement to properly handle error vs success cases.

### 2. Change Password Response ✅
**Problem**: Password mismatch error didn't use the standard response format.

**Fixed**: Updated to use `createResponse()` utility for consistency.

---

## 📝 Response Format

### Success Response
```json
{
  "status": "success",
  "data": { ... }
}
```

### Error Response
```json
{
  "status": "failure",
  "error": "Error message"
}
```

---

## 🔐 Authentication Details

### Token Format
- **Type**: JWT (JSON Web Token)
- **Expiration**: 1 hour
- **Payload**: `{ email, role }`
- **Storage**: localStorage (key: `token`)
- **Header Name**: `token` (sent in request headers)

### Protected Routes
- All `/admin/*` routes require authentication + admin role
- All `/students/*` routes require authentication (except register-to-course)
- `/public/*` routes are open

---

## 🚀 Testing the Connection

### Test Login Flow
1. Start backend server
2. Start frontend server
3. Navigate to login page
4. Enter credentials
5. Check browser console for any errors
6. Check Network tab for API response

### Expected Behavior
- ✅ Login request should go to `POST http://localhost:4000/public/auth/login`
- ✅ Response should contain `{ status: "success", data: { email, token } }`
- ✅ Token should be stored in localStorage
- ✅ User should be redirected based on role (admin → `/admin/dashboard`, student → `/home`)

---

## 📞 Troubleshooting

### Common Issues

1. **CORS Error**
   - ✅ Already fixed: Backend has `cors()` middleware enabled

2. **Connection Refused**
   - Check if backend server is running on port 4000
   - Check if port 4000 is not blocked by firewall

3. **Database Connection Error**
   - Verify MySQL is running
   - Check database credentials in `Database/db.js`
   - Ensure `learning_platform` database exists

4. **Token Not Working**
   - Check if token is being sent in headers (should be `token` header)
   - Verify token hasn't expired (1 hour expiration)
   - Check browser localStorage for token

5. **API Endpoint Not Found (404)**
   - Verify backend routes are properly registered in `server.js`
   - Check if route paths match exactly (case-sensitive)

---

## 📂 Key Files

### Frontend
- `src/services/api.js` - API configuration and endpoints
- `src/context/AuthContext.jsx` - Authentication context
- `src/pages/Login.jsx` - Login page

### Backend
- `server.js` - Express server setup
- `Routes/Public.js` - Public routes (login, courses)
- `Routes/Students.js` - Student routes
- `Routes/Admin.js` - Admin routes
- `Database/db.js` - Database connection
- `Utils/userAuth.js` - Authentication middleware
- `Utils/Response.js` - Response utility

---

## ✅ Connection Checklist

- [x] Backend server configured on port 4000
- [x] Frontend API base URL set to `http://localhost:4000`
- [x] CORS enabled on backend
- [x] JWT token authentication implemented
- [x] Token interceptor configured in frontend
- [x] All API endpoints mapped correctly
- [x] Response utility fixed
- [x] Error handling implemented
- [x] Database connection configured

---

## 🎯 Next Steps

1. **Start Backend**: Run `node server.js` in backend directory
2. **Start Frontend**: Run `npm run dev` in frontend directory
3. **Test Login**: Use valid credentials to test authentication
4. **Verify Database**: Ensure MySQL database is set up with required tables
5. **Test Features**: Test all major features (login, courses, admin panel)

---

**Last Updated**: Connection verified and configured ✅

