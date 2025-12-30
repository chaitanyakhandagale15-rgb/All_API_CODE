const pool = require("./db/pool");

console.log("Fixing admin role case to lowercase (explicit update)...");

// First, let's see what we have
pool.query(
  "SELECT email, roles FROM users WHERE email LIKE '%admin%'",
  (err, data) => {
    if (err) {
      console.error("Error:", err);
      pool.end();
      return;
    }
    
    console.log("Before update:");
    data.forEach(u => console.log(`  ${u.email}: '${u.roles}'`));
    
    // Update each admin user explicitly
    const updates = data.map(user => {
      return new Promise((resolve, reject) => {
        pool.query(
          "UPDATE users SET roles = 'admin' WHERE email = ?",
          [user.email],
          (err2, result) => {
            if (err2) reject(err2);
            else resolve(result);
          }
        );
      });
    });
    
    Promise.all(updates).then(() => {
      console.log("\n✅ All admin roles updated");
      
      // Verify
      pool.query(
        "SELECT email, roles FROM users WHERE email LIKE '%admin%'",
        (err3, data3) => {
          if (err3) {
            console.error("Error verifying:", err3);
          } else {
            console.log("\nAfter update:");
            data3.forEach(u => console.log(`  ${u.email}: '${u.roles}'`));
          }
          pool.end();
        }
      );
    }).catch(err => {
      console.error("Error updating:", err);
      pool.end();
    });
  }
);

