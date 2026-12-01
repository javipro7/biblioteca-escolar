
const mongoose = require('mongoose');

const libroSchema = new mongoose.Schema({
    titulo: {
        type: String,
        required: true,
        trim: true
    },
    autor: {
        type: String,
        required: true,
        trim: true
    },
    isbn: {
        type: String,
        default: ''
    },
    categoria: {
        type: String,
        default: 'General'
    },
    anio_publicacion: {
        type: Number,
        required: true,
        min: 1
    },
    ejemplares_disponibles: {
        type: Number,
        default: 1,
        min: 0
    }
}, {
    timestamps: true,
    collection: 'libros'
});

module.exports = mongoose.model('Libro', libroSchema);
