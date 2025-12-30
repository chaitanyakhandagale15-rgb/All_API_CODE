const pool = require("./db/pool");

pool.query(
  "SELECT email, roles FROM users WHERE email LIKE '%admin%'",
  (err, data) => {
    if (err) {
      console.error("Error:", err);
    } else {
      console.log("Admin users in database:");
      console.log(JSON.stringify(data, null, 2));
    }
    pool.end();
  }
);

