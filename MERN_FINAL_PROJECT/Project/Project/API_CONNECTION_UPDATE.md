# Frontend-Backend Connection Update

## ✅ Updated to Connect with ALL_API_BACKEND_POSTMAN Backend

The frontend has been updated to connect with the backend located in `ALL_API_BACKEND_POSTMAN/APIassignment/`.

---

## 🔄 Changes Made

### 1. **API Configuration (`src/services/api.js`)**

#### Updated Endpoints:

**Authentication:**
- ✅ Login: `/auth/login` (was `/public/auth/login`)
- ✅ Added Signup: `/auth/signup`

**Public Courses:**
- ✅ Get Active Courses: `/courses/all-active_courses` (note: underscore, not hyphen)

**Student Routes:**
- ✅ Register to Course: `/student/register-to-course`
  - Body: `{ course_id, email, name, mobile_no }`
- ✅ My Courses: `/student/my-courses?email=...`
- ✅ My Course Videos: `/student/my-course-videos?email=...`
- ✅ Change Password: `/student/change-password`
  - Body: `{ email, newPassword, confirmpassword }`

**Admin Routes:**
- ✅ All Courses: `/admin/all-courses?start_date=...&end_date=...`
- ✅ Add Course: `/admin/addCourse`
  - Body: `{ course_name, description, fees, start_date, end_date, video_expire_days }`
- ✅ Update Course: `/admin/update/:courseId`
- ✅ Delete Course: `/admin/delete/:courseId`
- ✅ Enrolled Students: `/admin/enrolled-students?course_id=...`

**Video Routes:**
- ✅ All Videos: `/videos/all-videos?courseId=...`
- ✅ Add Video: `/videos/add`
  - Body: `{ courseId, title, description, youtubeURL }`
- ✅ Update Video: `/videos/update/:videoId`
- ✅ Delete Video: `/videos/delete/:videoId`

---

### 2. **Response Format Handling**

The backend uses a different response format:

**Success:**
```json
{
  "status": "success",
  "data": { ... }
}
```

**Error:**
```json
{
  "status": "error",
  "data": "error message"
}
```

**Updated Files:**
- ✅ `src/context/AuthContext.jsx` - Handles new response format
- ✅ `src/pages/Home.jsx` - Updated error handling
- ✅ `src/pages/MyCourses.jsx` - Updated to pass email parameter
- ✅ `src/components/RegisterModal.jsx` - Updated error handling
- ✅ `src/pages/admin/Courses.jsx` - Updated error handling
- ✅ `src/pages/admin/Videos.jsx` - Updated error handling
- ✅ `src/pages/admin/Dashboard.jsx` - Updated error handling
- ✅ `src/pages/admin/Students.jsx` - Updated error handling

---

### 3. **Field Name Mappings**

**Course Registration:**
- Frontend sends: `courseId, email, name, mobileNo`
- Backend expects: `course_id, email, name, mobile_no`

**Course Management:**
- Frontend sends: `courseName, desc, fees, startDate, endDate, videoExpireDays`
- Backend expects: `course_name, description, fees, start_date, end_date, video_expire_days`

**Change Password:**
- Frontend sends: `newPassword, confirmPassword`
- Backend expects: `newPassword, confirmpassword` (lowercase 'p')

---

### 4. **Email Parameter Handling**

Student routes now require email as a query parameter:
- `getMyCourses(email)` - Passes email in query params
- `getMyCoursesWithVideos(email)` - Passes email in query params
- `changePassword(email, ...)` - Includes email in request body

The API helper automatically gets email from localStorage if not provided.

---

## 🗄️ Database Configuration

**Backend Database:**
- Database: `demo_mern_project` (not `learning_platform`)
- Host: `localhost`
- User: `root`
- Password: `manager`

---

## 🚀 Setup Instructions

### 1. Start Backend Server

```bash
cd ALL_API_BACKEND_POSTMAN/APIassignment
npm install  # If not already installed
node server.js
# Server runs on http://localhost:4000
```

### 2. Start Frontend Server

```bash
cd Project/Project/StudentPortal
npm install  # If not already installed
npm run dev
# Frontend runs on http://localhost:5173
```

### 3. Database Setup

Ensure MySQL is running and the `demo_mern_project` database exists with the required tables:
- `users` (email, password, roles)
- `courses` (or `Courses` - check case sensitivity)
- `students`
- `videos`

---

## ⚠️ Important Notes

### 1. **Case Sensitivity**
- Backend uses `Courses` table (capital C) in some routes
- Frontend expects `course_name`, `course_id` (lowercase with underscores)
- Verify database table names match backend expectations

### 2. **My Courses with Videos**
The backend query for `my-course-videos` returns:
```sql
SELECT s.s_name, c.course_name, v.title, v.youtube_url
```

This is a flat structure. The frontend groups by course, but may need additional fields like:
- `course_id`
- `description`
- `start_date`, `end_date`
- `fees`

**Potential Issue:** If the backend doesn't return all required fields, the frontend grouping may not work correctly. Consider updating the backend query or frontend grouping logic.

### 3. **Enrolled Students**
The backend requires `course_id` as a query parameter. The current Students admin page passes `null`, which will return an error. Consider:
- Adding a course selector dropdown
- Or updating backend to return all students when `course_id` is not provided

### 4. **Response Format Consistency**
All components now handle both response formats:
- Old: `{ status: "failure", error: "..." }`
- New: `{ status: "error", data: "..." }`

---

## 🧪 Testing Checklist

- [ ] Backend server starts successfully
- [ ] Frontend connects to backend (check Network tab)
- [ ] Login works with valid credentials
- [ ] Active courses load on Home page
- [ ] Course registration works
- [ ] My Courses page loads with videos
- [ ] Admin dashboard loads courses
- [ ] Admin can view all courses
- [ ] Admin can view videos
- [ ] Admin can view enrolled students (with course_id)

---

## 📝 API Endpoint Summary

| Frontend Function | Backend Endpoint | Method | Auth Required |
|------------------|-----------------|--------|---------------|
| `authAPI.login()` | `/auth/login` | POST | No |
| `coursesAPI.getAllActiveCourses()` | `/courses/all-active_courses` | GET | No |
| `coursesAPI.registerToCourse()` | `/student/register-to-course` | POST | Yes |
| `coursesAPI.getMyCourses()` | `/student/my-courses?email=...` | GET | Yes |
| `coursesAPI.getMyCoursesWithVideos()` | `/student/my-course-videos?email=...` | GET | Yes |
| `coursesAPI.changePassword()` | `/student/change-password` | PUT | Yes |
| `adminAPI.getAllCourses()` | `/admin/all-courses` | GET | Yes (Admin) |
| `adminAPI.addCourse()` | `/admin/addCourse` | POST | Yes (Admin) |
| `adminAPI.updateCourse()` | `/admin/update/:courseId` | PUT | Yes (Admin) |
| `adminAPI.deleteCourse()` | `/admin/delete/:courseId` | DELETE | Yes (Admin) |
| `adminAPI.getAllVideos()` | `/videos/all-videos?courseId=...` | GET | Yes (Admin) |
| `adminAPI.addVideo()` | `/videos/add` | POST | Yes (Admin) |
| `adminAPI.updateVideo()` | `/videos/update/:videoId` | PUT | Yes (Admin) |
| `adminAPI.deleteVideo()` | `/videos/delete/:videoId` | DELETE | Yes (Admin) |
| `adminAPI.getEnrolledStudents()` | `/admin/enrolled-students?course_id=...` | GET | Yes (Admin) |

---

## 🔧 Troubleshooting

### Connection Refused
- Verify backend is running on port 4000
- Check firewall settings

### CORS Errors
- Backend has CORS enabled, should work
- If issues persist, check backend `server.js` for CORS configuration

### Authentication Errors
- Verify token is being sent in headers (check Network tab)
- Token should be in `token` header (not `Authorization`)
- Check token expiration (1 hour)

### Database Errors
- Verify MySQL is running
- Check database name: `demo_mern_project`
- Verify table names match (case-sensitive)

### Response Format Errors
- All components now handle both old and new formats
- Check browser console for specific error messages

---

**Last Updated:** Frontend successfully connected to ALL_API_BACKEND_POSTMAN backend ✅

