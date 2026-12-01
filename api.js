
const express = require('express');

const Libro = require('../models/libro.js');
const Usuario = require('../models/Usuario.js');
const Prestamo = require('../models/prestamo.js');

const router = express.Router();

// RESUMEN DE LA BIBLIOTECA
router.get('/resumen', async (req, res) => {
    try {
        const libros = await Libro.countDocuments();
        const usuarios = await Usuario.countDocuments();
        const prestamos = await Prestamo.countDocuments({
            estado: 'Activo'
        });

        res.json({ libros, usuarios, prestamos });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// CONSULTAR LIBROS
router.get('/libros', async (req, res) => {
    try {
        const libros = await Libro.find().sort({ titulo: 1 });
        res.json(libros);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// REGISTRAR LIBRO
router.post('/libros', async (req, res) => {
    try {
        const { titulo, autor, categoria, isbn, anio_publicacion, ejemplares_disponibles } = req.body;

        const libro = await Libro.create({
            titulo, autor, categoria, isbn, anio_publicacion, ejemplares_disponibles
        });

        res.status(201).json(libro);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// MODIFICAR LIBRO
router.put('/libros/:id', async (req, res) => {
    try {
        const { titulo, autor, categoria, isbn, anio_publicacion, ejemplares_disponibles } = req.body;

        const libro = await Libro.findByIdAndUpdate(
            req.params.id,
            { titulo, autor, categoria, isbn, anio_publicacion, ejemplares_disponibles },
            { new: true, runValidators: true }
        );

        if (!libro) {
            return res.status(404).json({
                error: 'Libro no encontrado'
            });
        }

        res.json(libro);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ELIMINAR LIBRO
router.delete('/libros/:id', async (req, res) => {
    try {
        const prestamos = await Prestamo.exists({
            id_libro: req.params.id
        });

        if (prestamos) {
            return res.status(409).json({
                error: 'El libro tiene historial de prestamos'
            });
        }

        const libro = await Libro.findByIdAndDelete(req.params.id);

        if (!libro) {
            return res.status(404).json({
                error: 'Libro no encontrado'
            });
        }

        res.json({
            mensaje: 'Libro eliminado correctamente'
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
