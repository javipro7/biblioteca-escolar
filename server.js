
require('dotenv').config();

const express = require('express');
const path = require('path');

const conectarDB = require('./config/db.js');
const apiRoutes = require('./routes/api.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(express.static(
    path.join(__dirname, 'public')
));

app.get('/api/estado', (req, res) => {
    res.json({
        mensaje: 'Servidor funcionando correctamente'
    });
});

app.use('/api', apiRoutes);

async function iniciarServidor() {
    await conectarDB();

    app.listen(PORT, '127.0.0.1', () => {
        console.log(`App en http://localhost:${PORT}`);
    });
}

iniciarServidor();
