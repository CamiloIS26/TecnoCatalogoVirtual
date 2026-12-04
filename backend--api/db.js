require('dotenv').config();
const mySql = require('mysql2');

const db = mySql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'catalogo'
});

module.exports = db;
