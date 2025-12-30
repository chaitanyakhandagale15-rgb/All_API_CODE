const express = require("express");
const pool = require("../db/pool");
const result = require("../utils/result");
const CryptoJS = require("crypto-js");

const router = express.Router();


// 1️⃣ GET my courses
router.get("/my-courses", (req, res) => {
  const { email } = req.query;

  // Normalize email
  const normalizedEmail = email ? email.trim().toLowerCase() : '';

  const sql = `
    SELECT s.reg_no, s.s_name as name, s.email, c.course_name, c.course_id
    FROM students s
    JOIN courses c ON s.course_id = c.course_id
    WHERE LOWER(TRIM(s.email)) = ?
  `;

  pool.query(sql, [normalizedEmail], (error, data) => {
    res.send(result.createResult(error, data));
  });
});


// 2️⃣ Register student to course
router.post("/register-to-course", (req, res) => {
  const { name, email, course_id, mobile_no } = req.body;

  // Basic validation
  if (!name || !email || !course_id || !mobile_no) {
    return res.send(result.createResult("All fields are required: name, email, course_id, mobile_no"));
  }

  // Trim and normalize email
  const normalizedEmail = email.trim().toLowerCase();

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    return res.send(result.createResult("Invalid email format"));
  }

  // Validate mobile number (should be 10 digits)
  if (!/^\d{10}$/.test(mobile_no)) {
    return res.send(result.createResult("Mobile number must be 10 digits"));
  }

  // Hash the default password "SUNBEAM"
  const defaultPassword = "SUNBEAM";
  const hashedPassword = CryptoJS.SHA256(defaultPassword).toString();

  // First, check if user exists
  pool.query(
    "SELECT email FROM users WHERE LOWER(TRIM(email)) = ?",
    [normalizedEmail],
    (userError, userData) => {
      if (userError) {
        return res.send(result.createResult("Database error while checking user"));
      }

      // If user doesn't exist, create user account with default password "SUNBEAM"
      if (!userData || userData.length === 0) {
        pool.query(
          "INSERT INTO users (email, password, roles) VALUES (?, ?, 'student')",
          [normalizedEmail, hashedPassword],
          (insertUserError, insertUserData) => {
            if (insertUserError) {
              // If user already exists (race condition), continue to student registration
              if (insertUserError.code !== 'ER_DUP_ENTRY') {
                return res.send(result.createResult("Failed to create user account: " + insertUserError.message));
              }
            }
            // User created or already exists, now register student to course
            registerStudent();
          }
        );
      } else {
        // User exists, just register student to course
        registerStudent();
      }
    }
  );

  // Function to register student to course
  function registerStudent() {
  const sql = `
    INSERT INTO students (s_name, email, course_id, mobile_no)
    VALUES (?,?,?,?)
  `;

  pool.query(
    sql,
      [name, normalizedEmail, course_id, mobile_no],
    (error, data) => {
        if (error) {
          // Handle duplicate entry or foreign key constraint errors
          if (error.code === 'ER_DUP_ENTRY') {
            return res.send(result.createResult("You are already registered for this course"));
          }
          if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.send(result.createResult("Invalid course ID"));
    }
          return res.send(result.createResult(error.message || "Registration failed"));
        }
        res.send(result.createResult(null, "Registration successful. User account created with password: SUNBEAM"));
      }
    );
  }
});


// 3️⃣ Change password (HASHED)
router.put("/change-password", (req, res) => {
  const { email, newPassword, confirmpassword } = req.body;

  if (newPassword !== confirmpassword) {
    return res
      .status(400)
      .json({ message: "New password and confirm password do not match" });
  }

  const hashed = CryptoJS.SHA256(newPassword).toString();
  const sql = `UPDATE users SET password = ? WHERE email = ?`;

  pool.query(sql, [hashed, email], (error, data) => {
    res.send(result.createResult(error, data));
  });
});


// 4️⃣ My course videos
router.get("/my-course-videos", (req, res) => {
  const { email } = req.query;

  if (!email) {
    return res.send(result.createResult("email is required"));
  }

  // Normalize email
  const normalizedEmail = email ? email.trim().toLowerCase() : '';

  // Use LEFT JOIN for videos so courses without videos still appear
  // Return all course fields and video fields
  // Note: Course description column is 'descrip' not 'description'
  // Video description column may not exist in database, so we exclude it
  const sql = `
    SELECT 
      c.course_id,
      c.course_name,
      c.descrip as description,
      c.start_date,
      c.end_date,
      c.fees,
      c.video_expire_days,
      v.video_id,
      v.title,
      NULL as video_description,
      v.youtube_url,
      v.added_at
    FROM students s
    JOIN courses c ON s.course_id = c.course_id
    LEFT JOIN videos v ON c.course_id = v.course_id
    WHERE LOWER(TRIM(s.email)) = ?
    ORDER BY c.course_id, v.video_id
  `;

  pool.query(sql, [normalizedEmail], (error, data) => {
    res.send(result.createResult(error, data));
  });
});

module.exports = router;
