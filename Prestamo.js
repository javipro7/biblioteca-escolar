const mongoose = require('mongoose');

const prestamoSchema = new mongoose.Schema({
    id_libro: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Libro',
        required: true
    },
    id_usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    fecha_prestamo: {
        type: Date,
        default: Date.now
    },
    fecha_devolucion: {
        type: Date,
        default: null
    },
    estado: {
        type: String,
        enum: ['Activo', 'Devuelto'],
        default: 'Activo'
    }
}, {
    collection: 'Prestamos',
    timestamps: true
});

module.exports = mongoose.model('Prestamo', prestamoSchema);