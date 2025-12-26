const express = require("express");
const pool = require("../db/pool");
const result = require("../utils/result");
const CryptoJS = require("crypto-js");

const router = express.Router();


// 1️⃣ GET my courses
router.get("/my-courses", (req, res) => {
  const { email } = req.query;

  const sql = `
    SELECT s.reg_no, s.s_name, s.email, c.course_name, c.course_id
    FROM students s
    JOIN courses c ON s.course_id = c.course_id
    WHERE s.email = ?
  `;

  pool.query(sql, [email], (error, data) => {
    res.send(result.createResult(error, data));
  });
});


// 2️⃣ Register student to course
router.post("/register-to-course", (req, res) => {
  const { name, email, course_id, mobile_no } = req.body;

  const sql = `
    INSERT INTO students (s_name, email, course_id, mobile_no)
    VALUES (?,?,?,?)
  `;

  pool.query(
    sql,
    [name, email, course_id, mobile_no],
    (error, data) => {
      res.send(result.createResult(error, data));
    }
  );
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
    return res.status(400).json({ message: "email is required" });
  }

  const sql = `
    SELECT s.s_name, c.course_name, v.title, v.youtube_url
    FROM students s
    JOIN courses c ON s.course_id = c.course_id
    JOIN videos v ON c.course_id = v.course_id
    WHERE s.email = ?
  `;

  pool.query(sql, [email], (error, data) => {
    res.send(result.createResult(error, data));
  });
});

module.exports = router;
