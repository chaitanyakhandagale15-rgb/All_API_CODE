const pool = require("./db/pool");
const CryptoJS = require("crypto-js");

// Admin credentials to fix - try both possible emails
const adminEmails = ["admin@gmail.com", "admin@studentportal.com"];
const adminPassword = "admin123";

// Hash the password
const hashedPassword = CryptoJS.SHA256(adminPassword).toString();

console.log("Fixing admin passwords...");
console.log(`Password: ${adminPassword}`);
console.log(`Hashed Password: ${hashedPassword}\n`);

let processed = 0;
const totalEmails = adminEmails.length;

adminEmails.forEach((adminEmail) => {
  // Check if user exists
  pool.query(
    "SELECT email, roles FROM users WHERE email = ?",
    [adminEmail],
    (err, results) => {
      if (err) {
        console.error(`❌ Database error for ${adminEmail}:`, err);
        processed++;
        if (processed === totalEmails) pool.end();
        return;
      }

      if (results.length === 0) {
        console.log(`⚠️  User ${adminEmail} not found. Creating new admin user...`);
        
        // Create new admin user
        pool.query(
          "INSERT INTO users (email, password, roles) VALUES (?, ?, 'admin')",
          [adminEmail, hashedPassword],
          (insertErr, insertData) => {
            if (insertErr) {
              console.error(`❌ Error creating admin user ${adminEmail}:`, insertErr.message);
            } else {
              console.log(`✅ Admin user created: ${adminEmail}`);
            }
            processed++;
            if (processed === totalEmails) {
              console.log(`\n✅ All admin users processed!`);
              console.log(`\nYou can now login with either:`);
              adminEmails.forEach(email => {
                console.log(`   Email: ${email} / Password: ${adminPassword}`);
              });
              pool.end();
            }
          }
        );
      } else {
        console.log(`✅ User found: ${results[0].email} (${results[0].roles})`);
        console.log(`   Updating password hash...`);
        
        // Update password hash
        pool.query(
          "UPDATE users SET password = ? WHERE email = ?",
          [hashedPassword, adminEmail],
          (updateErr, updateData) => {
            if (updateErr) {
              console.error(`❌ Error updating password for ${adminEmail}:`, updateErr.message);
            } else {
              console.log(`✅ Password updated for ${adminEmail}`);
            }
            processed++;
            if (processed === totalEmails) {
              console.log(`\n✅ All admin users processed!`);
              console.log(`\nYou can now login with either:`);
              adminEmails.forEach(email => {
                console.log(`   Email: ${email} / Password: ${adminPassword}`);
              });
              pool.end();
            }
          }
        );
      }
    }
  );
});

