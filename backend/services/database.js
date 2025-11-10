require("dotenv").config();
const mysql = require("mysql2");

const config = mysql.createPool({
    host: "atp.fhstp.ac.at",
    port: 8007,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: "cc241038",
    connectionLimit: 20
});

config.query('SELECT 1', (err) => {
    if (err) {
        console.error('Database connection failed:', err);
    } else {
        console.log('Connected to database vinh was here');
    }
});

module.exports = {config};