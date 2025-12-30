# Admin Login Debugging Guide

## Quick Fix Steps:

1. **Clear Browser Storage:**
   - Open Browser DevTools (F12)
   - Go to Application/Storage tab
   - Clear Local Storage
   - Or run in console: `localStorage.clear()`

2. **Login with Admin Credentials:**
   - Email: `admin@gmail.com` or `admin@studentportal.com`
   - Password: `admin123`

3. **Check Browser Console:**
   - Open DevTools (F12) → Console tab
   - Look for these logs:
     - `=== LOGIN SUCCESS ===`
     - `Result role:` (should show role from backend)
     - `Normalized role:` (should be "admin")
     - `Is admin?` (should be true)
     - `AdminProtectedRoute:` (should show isAdmin: true)

4. **If Still Not Working:**
   - Check the Network tab in DevTools
   - Look at the `/auth/login` request
   - Verify the response contains `role: "admin"` (lowercase)

## Expected Flow:

1. Login → Backend returns role in JWT token
2. Frontend decodes token and sets user state
3. Navigation to `/admin/dashboard`
4. `AdminProtectedRoute` checks role
5. If admin → Show dashboard
6. If not admin → Redirect to `/home`

## Common Issues:

- **Role is "Admin" (capitalized)**: Backend converts to lowercase, should work
- **Token not decoded**: Check if `jwt-decode` package is installed
- **State not updating**: Check console logs for role values
- **Redirecting to /home**: Role check is failing, check console logs

