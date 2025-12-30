-- Insert Admin and Student Users
-- Database: demo_mern_project
-- Password hashing: SHA256

-- Admin User
-- Email: admin@studentportal.com
-- Password: admin123 (hashed: 240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9)
INSERT INTO users (email, password, role) 
VALUES (
  'admin@studentportal.com',
  '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
  'admin'
)
ON DUPLICATE KEY UPDATE email=email;

-- Student User
-- Email: student@studentportal.com
-- Password: student123 (hashed: 7c6a180b36896a0a8c02787eeafb0e4c)
-- Note: This is a placeholder hash, actual hash will be different
-- Use the Node.js script for accurate hashing
INSERT INTO users (email, password, role) 
VALUES (
  'student@studentportal.com',
  SHA2('student123', 256),
  'student'
)
ON DUPLICATE KEY UPDATE email=email;

-- Note: MySQL SHA2 function returns hex string, but we need to match CryptoJS.SHA256
-- It's better to use the Node.js script (insertUsers.js) for accurate password hashing

