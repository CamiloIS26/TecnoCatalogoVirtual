const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/productos', (req, res) => {
    const { nombre, min, max } = req.query;
    let sql = 'SELECT p.*, c.nombre AS categoria FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id_categoria';
    const condiciones = [];
    const params = [];

    if (nombre) {                                   //filtro por precios 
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

app.get('/api/categorias', (req, res) => {       // Endpoint para obtener todas las categorías
    db.query('SELECT * FROM categorias', (err, result) => {
        if (err) {
            console.error('Error MySQL:', err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json(result);
    });
});
app.post('/api/comprar', async (req, res) => {        // Endpoint para procesar la compra
    const items = req.body && req.body.items;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'El carrito está vacío' });
    }

    let conexion;
    try {
        conexion = await db.promise().getConnection();
        await conexion.beginTransaction();

        for (const item of items) {
            const cantidad = Number(item.cantidad);
            if (!Number.isInteger(cantidad) || cantidad <= 0) {
                throw new Error('Cantidad inválida');
            }

            const [resultado] = await conexion.query(
                'UPDATE productos SET stock = stock - ? WHERE id = ? AND stock >= ?',
                [cantidad, item.id, cantidad]
            );

            if (resultado.affectedRows === 0) {
                throw new Error(`No hay stock suficiente de "${item.nombre || 'un producto'}"`);
            }
        }

        await conexion.commit();
        res.json({ ok: true });
    } catch (err) {
        if (conexion) await conexion.rollback();
        console.error('Error en la compra:', err.message);
        res.status(400).json({ error: err.message });
    } finally {
        if (conexion) conexion.release();
    }
});

app.listen(5013, () => {
    console.log('API del catálogo en el puerto 5013');
});