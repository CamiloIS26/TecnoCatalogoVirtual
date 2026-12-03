const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/registro', async (req, res) => {
    const { usuario, password } = req.body;

    if (!usuario || !password) {
        return res.status(400).json({ error: 'Completa usuario y contraseña' });
    }
    if (password.length < 4) {
        return res.status(400).json({ error: 'La contraseña debe tener al menos 4 caracteres' });
    }

    try {
        const hash = await bcrypt.hash(password, 10);
        db.query('INSERT INTO usuarios (usuario, password) VALUES (?, ?)', [usuario, hash], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ error: 'Ese usuario ya existe' });
                }
                console.error('Error MySQL:', err.message);
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ id: result.insertId, usuario });
        });
    } catch (e) {
        res.status(500).json({ error: 'No se pudo crear la cuenta' });
    }
});

app.post('/api/login', (req, res) => {
    const { usuario, password } = req.body;

    if (!usuario || !password) {
        return res.status(400).json({ error: 'Completa usuario y contraseña' });
    }

    db.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario], async (err, rows) => {
        if (err) {
            console.error('Error MySQL:', err.message);
            return res.status(500).json({ error: err.message });
        }
        if (rows.length === 0) {
            return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
        }

        const coincide = await bcrypt.compare(password, rows[0].password);
        if (!coincide) {
            return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
        }

        res.json({ id: rows[0].id, usuario: rows[0].usuario });
    });
});

app.listen(5014, () => {
    console.log('API de autenticación en el puerto 5014');
});