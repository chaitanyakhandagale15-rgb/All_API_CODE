const pool = require("./db/pool");
const CryptoJS = require("crypto-js");

// Users to insert
const users = [
  {
    email: "admin@studentportal.com",
    password: "admin123",
    role: "admin"
  },
  {
    email: "student@studentportal.com",
    password: "student123",
    role: "student"
  }
];

// Convert callback-based pool.query to promise-based
const query = (sql, params) => {
  return new Promise((resolve, reject) => {
    pool.query(sql, params, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
};

async function insertUsers() {
  console.log("Starting user insertion...\n");

  for (const user of users) {
    try {
      // Hash the password
      const hashedPassword = CryptoJS.SHA256(user.password).toString();

      // Check if user already exists
      const existingUsers = await query(
        "SELECT email FROM users WHERE email = ?",
        [user.email]
      );

      if (existingUsers.length > 0) {
        console.log(`⚠️  User ${user.email} already exists. Skipping...\n`);
        continue;
      }

      // Insert user
      await query(
        "INSERT INTO users (email, password, roles) VALUES (?, ?, ?)",
        [user.email, hashedPassword, user.role]
      );

      console.log(`✅ Successfully inserted ${user.role}: ${user.email}`);
      console.log(`   Password: ${user.password}\n`);
    } catch (error) {
      console.error(`❌ Error processing user ${user.email}:`, error.message);
    }
  }

  console.log("✅ User insertion process completed!");
  console.log("\nYou can now login with:");
  console.log("Admin: admin@studentportal.com / admin123");
  console.log("Student: student@studentportal.com / student123");
  
  // Close the connection pool
  pool.end();
}

// Run the script
insertUsers().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});

