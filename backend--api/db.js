const mySql = require('mysql2');
const db = mySql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'catalogo'
});

module.exports = db;
