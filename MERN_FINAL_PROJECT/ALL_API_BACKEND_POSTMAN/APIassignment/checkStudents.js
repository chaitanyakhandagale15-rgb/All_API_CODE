const pool = require("./db/pool");

pool.query(
  "SELECT email, roles FROM users WHERE roles = 'student' OR roles = 'Student'",
  (err, data) => {
    if (err) {
      console.error("Error:", err);
    } else {
      console.log("Student users in database:");
      if (data.length === 0) {
        console.log("No students found. Here are some options:");
        console.log("\n1. Register for a course (creates student account automatically)");
        console.log("2. Use the insertUsers.js script to create a test student");
      } else {
        data.forEach((student, index) => {
          console.log(`${index + 1}. Email: ${student.email}, Role: ${student.roles}`);
        });
      }
    }
    pool.end();
  }
);

