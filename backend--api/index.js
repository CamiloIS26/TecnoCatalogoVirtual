const express = require('express');
const cors = require('cors'); 
const mySql = require('mysql2');

const app = express();
app.use(cors());

const db = mySql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'catalogo'
});

app.get('/api/productos', (req, res) => {
    const { nombre, min, max } = req.query;
    let sql = 'SELECT p.*, c.nombre AS categoria FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id';
    const condiciones = [];
    const params = [];

    if (nombre) {
        condiciones.push('p.nombre LIKE ?');
        params.push(`%${nombre}%`);
    }
    if (min !== undefined && min !== '' && !isNaN(min)) {
        condiciones.push('p.precio >= ?');
        params.push(Number(min));
    }
    if (max !== undefined && max !== '' && !isNaN(max)) {
        condiciones.push('p.precio <= ?');
        params.push(Number(max));
    }

    if (condiciones.length > 0) {
        sql += ' WHERE ' + condiciones.join(' AND ');
    }

    db.query(sql, params, (err, result) => {
        if (err) {
            console.error('Error MySQL:', err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json(result);
    });
});

app.listen(5013, () => {
    console.log('Servidor corriendo en el puerto 5013');
});