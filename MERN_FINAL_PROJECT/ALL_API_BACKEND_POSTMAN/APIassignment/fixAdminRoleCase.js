const pool = require("./db/pool");

console.log("Fixing admin role case to lowercase...");

pool.query(
  "UPDATE users SET roles = 'admin' WHERE roles = 'Admin' OR roles = 'ADMIN'",
  (err, data) => {
    if (err) {
      console.error("Error updating roles:", err);
    } else {
      console.log("✅ Updated admin roles to lowercase");
      console.log("Affected rows:", data.affectedRows);
      
      // Verify the update
      pool.query(
        "SELECT email, roles FROM users WHERE email LIKE '%admin%'",
        (err2, data2) => {
          if (err2) {
            console.error("Error verifying:", err2);
          } else {
            console.log("\nAdmin users after update:");
            console.log(JSON.stringify(data2, null, 2));
          }
          pool.end();
        }
      );
    }
  }
);

