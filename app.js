
const API = '/api';

let libros = [];

const campo = id => document.getElementById(id);

async function solicitud(ruta, opciones = {}) {
    const respuesta = await fetch(API + ruta, opciones);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.error || 'Error en la operación');
    }

    return datos;
}

function mostrarMensaje(texto, tipo = 'success') {
    const alerta = campo('mensaje');

    alerta.className = 'alert alert-' + tipo;
    alerta.textContent = texto;

    setTimeout(() => {
        alerta.textContent = '';
        alerta.className = '';
    }, 5000);
}

// CARGAR ESTADÍSTICAS

async function cargarResumen() {
    try {
        const datos = await solicitud('/resumen');

        campo('totalLibros').textContent = datos.libros;
        campo('totalUsuarios').textContent = datos.usuarios;
        campo('totalPrestamos').textContent = datos.prestamos;

    } catch (error) {
        mostrarMensaje(error.message, 'danger');
    }
}

// CONSULTAR LIBROS

async function cargarLibros() {
    try {
        libros = await solicitud('/libros');
        mostrarLibros(libros);
    } catch (error) {
        mostrarMensaje(error.message, 'danger');
    }
}

function mostrarLibros(lista) {
    const tabla = campo('tablaLibros');

    tabla.replaceChildren();

    lista.forEach(libro => {
        const fila = document.createElement('tr');

        const valores = [
            libro.titulo,
            libro.autor,
            libro.categoria,
            libro.isbn,
            libro.anio_publicacion,
            libro.ejemplares_disponibles
        ];

        valores.forEach(valor => {
            const celda = document.createElement('td');
            celda.textContent = valor ?? '-';
            fila.appendChild(celda);
        });

        const acciones = document.createElement('td');

        const editar = document.createElement('button');
        editar.className = 'btn btn-primary btn-sm me-2 mb-1';
        editar.textContent = 'Editar';
        editar.onclick = () => editarLibro(libro._id);

        const eliminar = document.createElement('button');
        eliminar.className = 'btn btn-danger btn-sm mb-1';
        eliminar.textContent = 'Eliminar';
        eliminar.onclick = () => eliminarLibro(libro._id);

        acciones.append(editar, eliminar);
        fila.appendChild(acciones);
        tabla.appendChild(fila);
    });
}

// REGISTRAR O ACTUALIZAR LIBRO

campo('formLibro').addEventListener('submit', async evento => {
    evento.preventDefault();

    const id = campo('libroId').value;

    const libro = {
        titulo: campo('titulo').value.trim(),
        autor: campo('autor').value.trim(),
        categoria: campo('categoria').value.trim() || 'General',
        isbn: campo('isbn').value.trim(),
        anio_publicacion: Number(campo('anio_publicacion').value),
        ejemplares_disponibles: Number(
            campo('ejemplares_disponibles').value
        )
    };

    try {
        await solicitud(id ? '/libros/' + id : '/libros', {
            method: id ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(libro)
        });

        mostrarMensaje(
            id ? 'Libro actualizado correctamente'
               : 'Libro registrado correctamente'
        );

        limpiarFormulario();

        await cargarLibros();
        await cargarResumen();

    } catch (error) {
        mostrarMensaje(error.message, 'danger');
    }
});

// EDITAR LIBRO

function editarLibro(id) {
    const libro = libros.find(item => item._id === id);

    if (!libro) return;

    campo('libroId').value = libro._id;
    campo('titulo').value = libro.titulo;
    campo('autor').value = libro.autor;
    campo('categoria').value = libro.categoria || '';
    campo('isbn').value = libro.isbn || '';
    campo('anio_publicacion').value = libro.anio_publicacion;
    campo('ejemplares_disponibles').value =
        libro.ejemplares_disponibles;

    campo('libros').scrollIntoView({
        behavior: 'smooth'
    });
}

// ELIMINAR LIBRO

async function eliminarLibro(id) {
    const confirmar = confirm(
        '¿Deseas eliminar este libro?'
    );

    if (!confirmar) return;

    try {
        await solicitud('/libros/' + id, {
            method: 'DELETE'
        });

        mostrarMensaje('Libro eliminado correctamente');

        await cargarLibros();
        await cargarResumen();

    } catch (error) {
        mostrarMensaje(error.message, 'danger');
    }
}

// BUSCADOR

campo('buscador').addEventListener('input', evento => {
    const texto = evento.target.value.toLowerCase();

    const filtrados = libros.filter(libro =>
        libro.titulo.toLowerCase().includes(texto) ||
        libro.autor.toLowerCase().includes(texto)
    );

    mostrarLibros(filtrados);
});

// LIMPIAR FORMULARIO

function limpiarFormulario() {
    campo('formLibro').reset();
    campo('libroId').value = '';
}

campo('cancelar').addEventListener(
    'click', limpiarFormulario
);

// INICIAR APLICACIÓN

cargarLibros();
cargarResumen();