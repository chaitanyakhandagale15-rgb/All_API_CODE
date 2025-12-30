const express = require("express");
const pool = require("../db/pool");
const CryptoJS = require("crypto-js");
const jwt = require("jsonwebtoken");
const result = require("../utils/result");
const config = require("../utils/config");

const router = express.Router();

// SIGNUP
router.post("/signup", (req, res) => {
  const { email, password, role } = req.body;
  
  // Trim and lowercase email for consistency
  const normalizedEmail = email ? email.trim().toLowerCase() : '';
  
  if (!normalizedEmail || !password) {
    return res.send(result.createResult("Email and password are required"));
  }
  
  const hashed = CryptoJS.SHA256(password).toString();

  pool.query(
    "INSERT INTO users(email,password,roles) VALUES (?,?,?)",
    [normalizedEmail, hashed, role],
    (err, data) => {
      if (err) {
        return res.send(result.createResult(err));
      }
      res.send(result.createResult(null, data));
    }
  );
});

// LOGIN
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  
  // Trim and lowercase email for consistency
  const normalizedEmail = email ? email.trim().toLowerCase() : '';
  
  if (!normalizedEmail || !password) {
    return res.send(result.createResult("Email and password are required"));
  }

  const hashed = CryptoJS.SHA256(password).toString();

  pool.query(
    "SELECT email, roles FROM users WHERE LOWER(TRIM(email))=? AND password=?",
    [normalizedEmail, hashed],
    (err, data) => {
      if (err) {
        console.error("Login database error:", err);
        return res.send(result.createResult(err));
      }

      if (!data || data.length === 0) {
        console.log("Login failed: No matching user found for email:", normalizedEmail);
        return res.send(result.createResult("Invalid credentials"));
      }

      // Ensure role is lowercase for consistency
      const userRole = (data[0].roles || '').toLowerCase();

      const payload = {
        email: data[0].email,
        role: userRole
      };

      const token = jwt.sign(payload, config.SECRET, { expiresIn: "1h" });

      console.log("Login successful for:", data[0].email, "Role:", userRole);

      res.send(result.createResult(null, { ...payload, token }));
    }
  );
});

module.exports = router;
