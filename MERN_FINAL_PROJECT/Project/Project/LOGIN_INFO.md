# Login Information & Test Credentials

## 🔐 Login Credentials

### Admin User
- **Email:** `admin@studentportal.com`
- **Password:** `admin123`
- **Role:** `admin`
- **Redirects to:** `/admin/dashboard`

### Student User
- **Email:** `student@studentportal.com`
- **Password:** `student123`
- **Role:** `student`
- **Redirects to:** `/home`

### New Students (After Course Registration)
- **Email:** The email you used when registering for a course
- **Password:** `SUNBEAM` (default password)
- **Role:** `student`
- **Redirects to:** `/home`

## 📝 How to Insert Test Users

Run the insert users script:
```bash
cd ALL_API_BACKEND_POSTMAN/APIassignment
npm run insert-users
```

Or manually:
```bash
node insertUsers.js
```

## 🚀 Login Flow

1. User enters email and password
2. Frontend sends POST request to `/auth/login`
3. Backend validates credentials
4. Backend returns JWT token with user role
5. Frontend stores token in localStorage
6. Frontend navigates based on role:
   - Admin → `/admin/dashboard`
   - Student → `/home`

## 🔧 Login Endpoint

**URL:** `POST http://localhost:4000/auth/login`

**Request Body:**
```json
{
  "email": "admin@studentportal.com",
  "password": "admin123"
}
```

**Success Response:**
```json
{
  "status": "success",
  "data": {
    "email": "admin@studentportal.com",
    "role": "admin",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response:**
```json
{
  "status": "error",
  "data": "Invalid credentials"
}
```

## 🐛 Troubleshooting

### "Invalid credentials" Error
- Check if user exists in database
- Verify password is correct
- Check database column name is `role` (not `roles`)
- Ensure password is hashed correctly (SHA256)

### Blank Page After Login
- Check browser console for errors
- Verify navigation is happening
- Check if routes are properly configured
- Ensure components are rendering

### Token Issues
- Token expires after 1 hour
- Token stored in localStorage as `token`
- Token sent in request headers as `token` (not `Authorization`)

## ✅ Quick Test

1. Start backend:
   ```bash
   cd ALL_API_BACKEND_POSTMAN/APIassignment
   node server.js
   ```

2. Start frontend:
   ```bash
   cd Project/Project/StudentPortal
   npm run dev
   ```

3. Go to: `http://localhost:5173/login`

4. Login with:
   - Admin: `admin@studentportal.com` / `admin123`
   - Student: `student@studentportal.com` / `student123`

## 📍 Login Page Features

- Email input field
- Password input field
- Info box showing default password for new students
- Error message display
- Loading state during login
- Automatic navigation after successful login

