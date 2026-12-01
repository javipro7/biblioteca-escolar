
const mongoose = require('mongoose');

async function conectarDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: 'BibliotecaEscolar'
        });

        console.log('Conectado a MongoDB Atlas (BibliotecaEscolar)');

    } catch (error) {
        console.error('Error de conexion:', error.message);
        process.exit(1);
    }
}

module.exports = conectarDB;
