# Insert Users Script

This script inserts an admin user and a student user into the database.

## Users Created

### Admin User
- **Email:** `admin@studentportal.com`
- **Password:** `admin123`
- **Role:** `admin`

### Student User
- **Email:** `student@studentportal.com`
- **Password:** `student123`
- **Role:** `student`

## How to Run

### Method 1: Using npm script (Recommended)
```bash
cd ALL_API_BACKEND_POSTMAN/APIassignment
npm run insert-users
```

### Method 2: Direct Node.js execution
```bash
cd ALL_API_BACKEND_POSTMAN/APIassignment
node insertUsers.js
```

## Prerequisites

1. **MySQL Database Running**
   - Make sure MySQL is running
   - Database `demo_mern_project` should exist
   - Table `users` should exist

2. **Dependencies Installed**
   ```bash
   npm install
   ```

## What the Script Does

1. Checks if users already exist (skips if they do)
2. Hashes passwords using SHA256 (same as login)
3. Inserts users into the `users` table
4. Displays success/error messages

## Testing Login

After running the script, you can test login:

### Admin Login
- Go to: `http://localhost:5173/login`
- Email: `admin@studentportal.com`
- Password: `admin123`
- Should redirect to: `/admin/dashboard`

### Student Login
- Go to: `http://localhost:5173/login`
- Email: `student@studentportal.com`
- Password: `student123`
- Should redirect to: `/home`

## Notes

- The script uses the same password hashing method as the login system (CryptoJS.SHA256)
- If users already exist, they will be skipped (no duplicates)
- The script will close the database connection when done

## Troubleshooting

### Error: "Cannot connect to database"
- Check if MySQL is running
- Verify database credentials in `db/pool.js`
- Ensure database `demo_mern_project` exists

### Error: "Table 'users' doesn't exist"
- Run the database schema script first
- Check `db/db.sql` for table creation

### Users already exist
- The script will skip existing users
- To re-insert, delete users from database first:
  ```sql
  DELETE FROM users WHERE email IN ('admin@studentportal.com', 'student@studentportal.com');
  ```

