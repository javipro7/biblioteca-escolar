
const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    matricula: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    grupo: {
        type: String,
        required: true
    },
    correo: {
        type: String,
        required: true,
        trim: true
    }
}, {
    timestamps: true,
    collection: 'Usuarios'
});

module.exports = mongoose.model('Usuario', usuarioSchema);
