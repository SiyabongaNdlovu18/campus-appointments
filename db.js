// db.js
const mysql = require('mysql2');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'Siyabonga56!',   // Your MySQL password
    database: 'tut_emalahleni'
});

module.exports = pool.promise();
