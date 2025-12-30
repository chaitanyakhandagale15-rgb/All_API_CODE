# React + Express: How They Work Together

This document explains how the React frontend and Express backend communicate and which files execute during the process.

---

## 📁 Project Structure

```
MERN_FINAL_PROJECT/
├── ALL_API_BACKEND_POSTMAN/APIassignment/    # Express Backend
│   ├── server.js                             # Main server entry point
│   ├── routers/                              # Route handlers
│   │   ├── auth.js                          # Authentication routes
│   │   ├── admin.js                         # Admin routes
│   │   ├── student.js                       # Student routes
│   │   ├── videos.js                        # Video routes
│   │   └── course.js                        # Course routes
│   ├── utils/                                # Utility functions
│   │   ├── auth.js                          # Authentication middleware
│   │   └── result.js                        # Response formatter
│   └── db/                                   # Database
│       └── pool.js                          # MySQL connection pool
│
└── Project/Project/StudentPortal/            # React Frontend
    ├── src/
    │   ├── main.jsx                         # React entry point
    │   ├── App.jsx                          # Main app component
    │   ├── services/
    │   │   └── api.js                       # API client (axios)
    │   ├── context/
    │   │   └── AuthContext.jsx              # Authentication state
    │   ├── pages/                           # Page components
    │   │   ├── Login.jsx
    │   │   ├── Home.jsx
    │   │   └── ...
    │   └── components/                      # Reusable components
```

---

## 🔄 Execution Flow: Complete Request Cycle

### Example: User Login Flow

Let's trace a complete login request from React to Express and back:

#### **1. User Action in Browser (React Frontend)**

**File: `src/pages/Login.jsx`**
```jsx
const handleSubmit = async (e) => {
  const result = await login(email, password);  // Calls AuthContext
}
```

**What happens:**
- User clicks "Login" button
- `Login.jsx` component executes `handleSubmit` function
- Calls `login()` function from `AuthContext`

---

#### **2. Context Layer (React Frontend)**

**File: `src/context/AuthContext.jsx`**
```jsx
const login = async (email, password) => {
  const response = await authAPI.login(email, password);  // Calls API service
  // Process response, store token in localStorage
}
```

**What happens:**
- `AuthContext.jsx` receives the login call
- Calls `authAPI.login()` from the API service layer
- This is where state management happens

---

#### **3. API Service Layer (React Frontend)**

**File: `src/services/api.js`**
```jsx
export const authAPI = {
  login: (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    return api.post('/auth/login', { email: normalizedEmail, password });
  }
};
```

**What happens:**
- `api.js` creates an HTTP request using axios
- Interceptor adds JWT token to headers (if exists)
- Sends POST request to: `http://localhost:4000/auth/login`
- Request includes: email and password in request body

**Key Configuration:**
```jsx
const API_BASE_URL = 'http://localhost:4000';  // Express server URL
const api = axios.create({ baseURL: API_BASE_URL });

// Interceptor automatically adds token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.token = token;  // Adds token to header
  }
  return config;
});
```

---

#### **4. Network Request (HTTP Protocol)**

**Request Details:**
```
Method: POST
URL: http://localhost:4000/auth/login
Headers: 
  - Content-Type: application/json
  - token: <jwt-token> (if exists)
Body: {
  "email": "admin@studentportal.com",
  "password": "admin123"
}
```

**What happens:**
- Browser sends HTTP request over network
- Request goes from React app (port 5173) to Express server (port 4000)
- Cross-Origin Resource Sharing (CORS) is enabled on Express to allow this

---

#### **5. Express Server Entry Point (Backend)**

**File: `ALL_API_BACKEND_POSTMAN/APIassignment/server.js`**
```javascript
const app = express()
app.use(express.json())        // Parse JSON bodies
app.use(cors())                // Enable CORS
app.use("/auth", authRouter)   // Routes login to auth router
app.listen(4000)
```

**What happens:**
- Express server receives the HTTP request
- `express.json()` middleware parses the JSON body
- `cors()` middleware allows requests from React frontend
- Routes request to `/auth` → matches `authRouter`

---

#### **6. Router Handler (Backend)**

**File: `ALL_API_BACKEND_POSTMAN/APIassignment/routers/auth.js`**
```javascript
router.post("/login", (req, res) => {
  const { email, password } = req.body;  // Extract data from request
  // Validate, hash password, query database
  // Generate JWT token
  res.send(result.createResult(null, { email, role, token }));  // Send response
});
```

**What happens:**
- `auth.js` router handles `/auth/login` POST request
- Extracts `email` and `password` from `req.body`
- Hashes password using SHA256
- Queries MySQL database to verify credentials
- Generates JWT token if valid
- Sends response back using `result.createResult()`

---

#### **7. Database Query (Backend)**

**File: `ALL_API_BACKEND_POSTMAN/APIassignment/db/pool.js`**
```javascript
pool.query(
  "SELECT email, roles FROM users WHERE LOWER(TRIM(email))=? AND password=?",
  [normalizedEmail, hashed],
  (err, data) => {
    // Handle query result
  }
);
```

**What happens:**
- MySQL connection pool executes SQL query
- Checks if user exists with matching email and password
- Returns user data if found

---

#### **8. Response Sent Back (Backend → Frontend)**

**Response Format:**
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

**What happens:**
- Express sends JSON response
- Response travels back over HTTP to React app
- Response includes status and data

---

#### **9. Response Handling (React Frontend)**

**File: `src/context/AuthContext.jsx` (again)**
```jsx
const response = await authAPI.login(email, password);
if (response.data.status === 'success') {
  localStorage.setItem('token', token);  // Store token
  setUser(userData);                     // Update React state
  return { success: true, role, user: userData };
}
```

**What happens:**
- Axios receives the response
- `AuthContext` checks if status is "success"
- Stores JWT token in `localStorage`
- Updates React state with user data
- Triggers re-render of components

---

#### **10. UI Update (React Frontend)**

**File: `src/pages/Login.jsx` (again)**
```jsx
if (result.success) {
  navigate('/admin/dashboard');  // Navigate to dashboard
}
```

**What happens:**
- Login component receives success result
- React Router navigates to appropriate page
- Components re-render with new user state
- User sees dashboard instead of login page

---

## 🔑 Key Concepts

### **1. Separation of Concerns**

| Layer | Responsibility | Files |
|-------|---------------|-------|
| **UI Layer** | User interface, user interactions | `src/pages/*.jsx`, `src/components/*.jsx` |
| **State Management** | React state, context | `src/context/AuthContext.jsx` |
| **API Client** | HTTP requests to backend | `src/services/api.js` |
| **HTTP Protocol** | Network communication | Browser ↔ Express server |
| **Routing** | Request routing | `server.js` → `routers/*.js` |
| **Business Logic** | Data processing, validation | `routers/*.js` |
| **Database** | Data storage | `db/pool.js` → MySQL |

### **2. Request Flow Diagram**

```
┌─────────────────────────────────────────────────────────────┐
│                    REACT FRONTEND (Port 5173)                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  User Action → Component → Context → API Service            │
│     (Login.jsx)   (AuthContext)   (api.js)                  │
│                                                              │
│                          │                                   │
│                          │ HTTP Request (POST /auth/login)  │
│                          ▼                                   │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ Network (HTTP)
                            │
┌─────────────────────────────────────────────────────────────┐
│                   EXPRESS BACKEND (Port 4000)                │
├─────────────────────────────────────────────────────────────┤
│                          │                                   │
│                          ▼                                   │
│  server.js → Middleware → Router → Business Logic           │
│              (CORS, JSON)  (auth.js)                        │
│                                                              │
│                          │                                   │
│                          ▼                                   │
│                    Database (MySQL)                          │
│                                                              │
│                          │                                   │
│                          ▼                                   │
│                   Response (JSON)                            │
│                          │                                   │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP Response
                            │
┌─────────────────────────────────────────────────────────────┐
│                    REACT FRONTEND (Port 5173)                │
├─────────────────────────────────────────────────────────────┤
│                          │                                   │
│                          ▼                                   │
│  API Service → Context → Component → UI Update              │
│    (api.js)   (AuthContext)   (Login.jsx)                   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### **3. File Execution Order for Login**

1. **React App Starts:**
   - `main.jsx` → renders `App.jsx`
   - `App.jsx` → sets up routing
   - User navigates to `/login`
   - `Login.jsx` component renders

2. **User Submits Form:**
   - `Login.jsx` → `handleSubmit()` executes
   - Calls `AuthContext.login()`
   - `AuthContext.jsx` → calls `authAPI.login()`
   - `api.js` → creates axios POST request

3. **Request Travels to Backend:**
   - Browser sends HTTP POST to `http://localhost:4000/auth/login`
   - Express server receives request

4. **Backend Processing:**
   - `server.js` → middleware (CORS, JSON parsing)
   - Routes to `routers/auth.js`
   - `auth.js` → `/login` handler executes
   - Queries database via `db/pool.js`
   - Generates JWT token
   - Sends response

5. **Response Returns to Frontend:**
   - Axios receives response in `api.js`
   - `AuthContext.jsx` processes response
   - Stores token in localStorage
   - Updates React state
   - `Login.jsx` receives result and navigates

---

## 📋 Common API Patterns in This Project

### **Pattern 1: Public Route (No Authentication)**

**Frontend (`src/services/api.js`):**
```jsx
getAllActiveCourses: () => api.get('/courses/all-active_courses')
```

**Backend (`server.js`):**
```javascript
app.use("/courses", courseRouter)  // No auth middleware before this
```

**Backend Route (`routers/course.js`):**
```javascript
router.get("/all-active_courses", (req, res) => {
  // No authentication check needed
  pool.query(sql, (err, data) => {
    res.send(result.createResult(err, data));
  });
});
```

---

### **Pattern 2: Protected Route (Authentication Required)**

**Frontend (`src/services/api.js`):**
```jsx
getMyCourses: (email) => api.get('/student/my-courses', { params: { email } })
```

**Backend (`server.js`):**
```javascript
app.use(authUser)  // Middleware checks authentication
app.use("/student", studentRouter)
```

**Backend Middleware (`utils/auth.js`):**
```javascript
function authUser(req, res, next) {
  const token = req.headers.token;
  // Verify JWT token
  if (valid) next();  // Continue to route
  else res.send(result.createResult("Unauthorized"));
}
```

**Backend Route (`routers/student.js`):**
```javascript
router.get("/my-courses", (req, res) => {
  // User is authenticated (passed middleware)
  pool.query(sql, (err, data) => {
    res.send(result.createResult(err, data));
  });
});
```

---

## 🛠️ How to Debug Request Flow

### **1. Frontend Debugging**

Add console logs in React:
```jsx
// In api.js
console.log('Sending request:', method, url, data);

// In AuthContext.jsx
console.log('Response received:', response.data);

// In component
console.log('Component state:', state);
```

**Browser DevTools:**
- Open Network tab (F12)
- Filter by "Fetch/XHR"
- See all HTTP requests and responses

### **2. Backend Debugging**

Add console logs in Express:
```javascript
// In router
router.post("/login", (req, res) => {
  console.log('Request received:', req.body);
  // ... processing
  console.log('Sending response:', response);
});
```

**Terminal Output:**
- See server logs in terminal where `node server.js` is running
- Look for errors, request logs, database queries

---

## 🚀 Starting the Application

### **1. Start Backend (Express)**

```bash
cd ALL_API_BACKEND_POSTMAN/APIassignment
node server.js
```

**What happens:**
- `server.js` executes
- Express app starts
- Listens on port 4000
- Routers are registered
- Database connection pool is created

### **2. Start Frontend (React)**

```bash
cd Project/Project/StudentPortal
npm run dev
```

**What happens:**
- Vite dev server starts
- `main.jsx` executes
- React app renders
- Serves on port 5173
- Hot module replacement enabled

---

## 📝 Summary

| Aspect | React (Frontend) | Express (Backend) |
|--------|-----------------|-------------------|
| **Entry Point** | `main.jsx` | `server.js` |
| **Runs On** | Browser (Port 5173) | Node.js Server (Port 4000) |
| **Language** | JavaScript (JSX) | JavaScript |
| **Role** | User Interface | API Server |
| **Communication** | HTTP Requests (axios) | HTTP Responses (Express) |
| **Data Storage** | localStorage, React State | MySQL Database |
| **Runs When** | User visits page | Server is started |

### **Key Takeaway**

React and Express are **completely separate applications** that communicate via **HTTP requests**. They run independently:
- React runs in the **browser** (client-side)
- Express runs on a **server** (server-side)
- They communicate over the **network** using HTTP protocol
- React makes requests, Express processes and responds

---

## 🔗 Related Files

- **API Configuration**: `src/services/api.js`
- **Backend Server**: `ALL_API_BACKEND_POSTMAN/APIassignment/server.js`
- **Authentication**: `src/context/AuthContext.jsx` + `routers/auth.js`
- **Database**: `db/pool.js` + `db/db.sql`

---

*This documentation explains the connection between React and Express in the MERN Student Portal project.*

