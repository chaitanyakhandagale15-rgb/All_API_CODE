const mysql2 = require("mysql2")

const pool = mysql2.createPool({
    host : 'localhost',
    user : 'root',
    password : 'manager',
    database : 'demo_mern_project'
});

module.exports = pool
