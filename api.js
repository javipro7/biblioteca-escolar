
const express = require('express');
const Libro = require('../models/libro.js');
const Usuario = require('../models/Usuario.js');
const Prestamo = require('../models/Prestamo.js');

const router = express.Router();

// ==========================================
// RESUMEN
// ==========================================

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

// ==========================================
// MODULO DE LIBROS
// ==========================================

router.get('/libros', async (req, res) => {
    try {
        res.json(await Libro.find().sort({ titulo: 1 }));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/libros', async (req, res) => {
    try {
        const {
            titulo, autor, categoria, isbn,
            anio_publicacion, ejemplares_disponibles
        } = req.body;

        const libro = await Libro.create({
            titulo, autor, categoria, isbn,
            anio_publicacion, ejemplares_disponibles
        });

        res.status(201).json(libro);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/libros/:id', async (req, res) => {
    try {
        const {
            titulo, autor, categoria, isbn,
            anio_publicacion, ejemplares_disponibles
        } = req.body;

        const libro = await Libro.findByIdAndUpdate(
            req.params.id,
            {
                titulo, autor, categoria, isbn,
                anio_publicacion, ejemplares_disponibles
            },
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

        res.json({ mensaje: 'Libro eliminado correctamente' });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ==========================================
// MODULO DE USUARIOS
// ==========================================

router.get('/usuarios', async (req, res) => {
    try {
        res.json(await Usuario.find().sort({ nombre: 1 }));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/usuarios', async (req, res) => {
    try {
        const { nombre, matricula, grupo, correo } = req.body;

        const existente = await Usuario.findOne({ matricula });

        if (existente) {
            return res.status(409).json({
                error: 'La matricula ya esta registrada'
            });
        }

        const usuario = await Usuario.create({
            nombre, matricula, grupo, correo
        });

        res.status(201).json(usuario);

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 400)
            .json({ error: error.message });
    }
});

router.put('/usuarios/:id', async (req, res) => {
    try {
        const { nombre, matricula, grupo, correo } = req.body;

        const usuario = await Usuario.findByIdAndUpdate(
            req.params.id,
            { nombre, matricula, grupo, correo },
            { new: true, runValidators: true }
        );

        if (!usuario) {
            return res.status(404).json({
                error: 'Usuario no encontrado'
            });
        }

        res.json(usuario);

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 400)
            .json({ error: error.message });
    }
});

router.delete('/usuarios/:id', async (req, res) => {
    try {
        const prestamos = await Prestamo.exists({
            id_usuario: req.params.id
        });

        if (prestamos) {
            return res.status(409).json({
                error: 'El usuario tiene historial de prestamos'
            });
        }

        const usuario = await Usuario.findByIdAndDelete(
            req.params.id
        );

        if (!usuario) {
            return res.status(404).json({
                error: 'Usuario no encontrado'
            });
        }

        res.json({ mensaje: 'Usuario eliminado correctamente' });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ==========================================
// MODULO DE PRESTAMOS
// ==========================================

// CONSULTAR HISTORIAL

router.get('/prestamos', async (req, res) => {
    try {
        const prestamos = await Prestamo.find()
            .populate('id_libro', 'titulo autor')
            .populate('id_usuario', 'nombre matricula')
            .sort({ fecha_prestamo: -1 });

        res.json(prestamos);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// REGISTRAR PRESTAMO

router.post('/prestamos', async (req, res) => {
    try {
        const { id_libro, id_usuario } = req.body;

        let prestamo;

        await Libro.db.transaction(async session => {

            const usuario = await Usuario.findById(
                id_usuario
            ).session(session);

            if (!usuario) {
                throw new Error('Usuario no encontrado');
            }

            const libro = await Libro.findOneAndUpdate(
                {
                    _id: id_libro,
                    ejemplares_disponibles: { $gte: 1 }
                },
                {
                    $inc: { ejemplares_disponibles: -1 }
                },
                {
                    new: true,
                    session
                }
            );

            if (!libro) {
                throw new Error(
                    'Libro no encontrado o sin ejemplares disponibles'
                );
            }

            const fechaLimite = new Date();

            fechaLimite.setDate(fechaLimite.getDate() + 7);

            const registros = await Prestamo.create([{
                id_libro,
                id_usuario,
                fecha_prestamo: new Date(),
                fecha_limite: fechaLimite,
                estado: 'Activo'
            }], { session });

            prestamo = registros[0];
        });

        res.status(201).json(prestamo);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ==========================================
// MODULO DE DEVOLUCIONES
// ==========================================

router.put('/prestamos/:id/devolver', async (req, res) => {
    try {
        await Libro.db.transaction(async session => {

            const prestamo = await Prestamo.findOneAndUpdate(
                {
                    _id: req.params.id,
                    estado: 'Activo'
                },
                {
                    $set: {
                        estado: 'Devuelto',
                        fecha_devolucion: new Date()
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!prestamo) {
                throw new Error(
                    'Prestamo no encontrado o ya devuelto'
                );
            }

            const libro = await Libro.findByIdAndUpdate(
                prestamo.id_libro,
                {
                    $inc: { ejemplares_disponibles: 1 }
                },
                {
                    new: true,
                    session
                }
            );

            if (!libro) {
                throw new Error('Libro no encontrado');
            }
        });

        res.json({
            mensaje: 'Devolucion registrada correctamente'
        });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
