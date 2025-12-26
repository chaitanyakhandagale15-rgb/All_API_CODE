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
  const hashed = CryptoJS.SHA256(password).toString();

  pool.query(
    "INSERT INTO users(email,password,roles) VALUES (?,?,?)",
    [email, hashed, role],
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
  const hashed = CryptoJS.SHA256(password).toString();

  pool.query(
    "SELECT email, roles FROM users WHERE email=? AND password=?",
    [email, hashed],
    (err, data) => {
      if (err) {
        return res.send(result.createResult(err));
      }

      if (!data || data.length === 0) {
        return res.send(result.createResult("Invalid credentials"));
      }

      const payload = {
        email: data[0].email,
        role: data[0].roles   // ✅ FIXED
      };

      const token = jwt.sign(payload, config.SECRET, { expiresIn: "1h" });

      res.send(result.createResult(null, { ...payload, token }));
    }
  );
});

module.exports = router;
