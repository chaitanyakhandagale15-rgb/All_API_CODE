const pool = require("./db/pool");
const CryptoJS = require("crypto-js");

// Get email from command line or use default
const studentEmail = process.argv[2] || "student@studentportal.com";
const newPassword = process.argv[3] || "student123";

// Hash the password
const hashedPassword = CryptoJS.SHA256(newPassword).toString();

console.log("Resetting student password...");
console.log(`Email: ${studentEmail}`);
console.log(`New Password: ${newPassword}`);
console.log(`Hashed Password: ${hashedPassword}\n`);

// Check if user exists
pool.query(
  "SELECT email, roles FROM users WHERE email = ?",
  [studentEmail],
  (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      pool.end();
      return;
    }

    if (results.length === 0) {
      console.log(`⚠️  User ${studentEmail} not found. Creating new student user...`);
      
      // Create new student user
      pool.query(
        "INSERT INTO users (email, password, roles) VALUES (?, ?, 'student')",
        [studentEmail, hashedPassword],
        (insertErr, insertData) => {
          if (insertErr) {
            console.error("❌ Error creating student user:", insertErr);
          } else {
            console.log(`✅ Student user created successfully!`);
            console.log(`   Email: ${studentEmail}`);
            console.log(`   Password: ${newPassword}`);
          }
          pool.end();
        }
      );
    } else {
      console.log(`✅ User found: ${results[0].email} (${results[0].roles})`);
      console.log("Updating password...");
      
      // Update password hash
      pool.query(
        "UPDATE users SET password = ? WHERE email = ?",
        [hashedPassword, studentEmail],
        (updateErr, updateData) => {
          if (updateErr) {
            console.error("❌ Error updating password:", updateErr);
          } else {
            console.log(`✅ Password updated successfully!`);
            console.log(`\nYou can now login with:`);
            console.log(`Email: ${studentEmail}`);
            console.log(`Password: ${newPassword}`);
          }
          pool.end();
        }
      );
    }
  }
);

