
// ==========================================
// CONFIGURACION GENERAL
// ==========================================

const campo = id => document.getElementById(id);

let libros = [];
let usuarios = [];
let prestamos = [];

async function solicitud(ruta, opciones = {}) {

    const respuesta = await fetch('/api' + ruta, opciones);

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.error || 'Error en la solicitud');
    }

    return datos;
}

function mostrarMensaje(texto, tipo = 'success', id = 'mensaje') {

    const alerta = campo(id);

    alerta.className = 'alert alert-' + tipo;
    alerta.textContent = texto;
}

function agregarCelda(fila, valor) {

    const celda = document.createElement('td');

    celda.textContent = valor ?? '-';

    fila.appendChild(celda);
}

function agregarAcciones(fila, editar, eliminar) {

    const acciones = document.createElement('td');

    const botonEditar = document.createElement('button');

    botonEditar.className = 'btn btn-primary btn-sm me-2';
    botonEditar.textContent = 'Editar';
    botonEditar.onclick = editar;

    const botonEliminar = document.createElement('button');

    botonEliminar.className = 'btn btn-danger btn-sm';
    botonEliminar.textContent = 'Eliminar';
    botonEliminar.onclick = eliminar;

    acciones.append(botonEditar, botonEliminar);

    fila.appendChild(acciones);
}

// ==========================================
// ESTADISTICAS
// ==========================================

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

// ==========================================
// MODULO DE LIBROS
// ==========================================

async function cargarLibros() {

    try {

        libros = await solicitud('/libros');

        filtrarLibros();
        actualizarSelectores();

    } catch (error) {

        mostrarMensaje(error.message, 'danger');

    }
}

function mostrarLibros(lista) {

    const tabla = campo('tablaLibros');

    tabla.replaceChildren();

    lista.forEach(libro => {

        const fila = document.createElement('tr');

        agregarCelda(fila, libro.titulo);
        agregarCelda(fila, libro.autor);
        agregarCelda(fila, libro.categoria);
        agregarCelda(fila, libro.isbn);
        agregarCelda(fila, libro.anio_publicacion);
        agregarCelda(fila, libro.ejemplares_disponibles);

        agregarAcciones(
            fila,
            () => editarLibro(libro._id),
            () => eliminarLibro(libro._id)
        );

        tabla.appendChild(fila);

    });
}

campo('formLibro').addEventListener('submit', async evento => {

    evento.preventDefault();

    const id = campo('libroId').value;

    const libro = {

        titulo: campo('titulo').value.trim(),
        autor: campo('autor').value.trim(),
        categoria: campo('categoria').value.trim(),
        isbn: campo('isbn').value.trim(),

        anio_publicacion:
            Number(campo('anio_publicacion').value),

        ejemplares_disponibles:
            Number(campo('ejemplares_disponibles').value)

    };

    try {

        await solicitud(
            id ? '/libros/' + id : '/libros',
            {
                method: id ? 'PUT' : 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(libro)
            }
        );

        mostrarMensaje(
            id ? 'Libro actualizado correctamente'
               : 'Libro registrado correctamente'
        );

        limpiarLibro();

        await cargarLibros();
        await cargarResumen();
        await cargarPrestamos();

    } catch (error) {

        mostrarMensaje(error.message, 'danger');

    }
});

function editarLibro(id) {

    const libro = libros.find(item => item._id === id);

    if (!libro) return;

    campo('libroId').value = libro._id;
    campo('titulo').value = libro.titulo;
    campo('autor').value = libro.autor;
    campo('categoria').value = libro.categoria ?? '';
    campo('isbn').value = libro.isbn ?? '';
    campo('anio_publicacion').value = libro.anio_publicacion;
    campo('ejemplares_disponibles').value = libro.ejemplares_disponibles;

    campo('libros').scrollIntoView({
        behavior: 'smooth'
    });
}

async function eliminarLibro(id) {

    if (!confirm('¿Deseas eliminar este libro?')) return;

    try {

        await solicitud('/libros/' + id, {
            method: 'DELETE'
        });

        mostrarMensaje('Libro eliminado correctamente');

        limpiarLibro();

        await cargarLibros();
        await cargarResumen();

    } catch (error) {

        mostrarMensaje(error.message, 'danger');

    }
}

function limpiarLibro() {

    campo('formLibro').reset();
    campo('libroId').value = '';
    campo('ejemplares_disponibles').value = 1;
}

function filtrarLibros() {

    const texto = campo('buscador').value.toLowerCase();

    const filtrados = libros.filter(libro =>
        String(libro.titulo ?? '').toLowerCase().includes(texto) ||
        String(libro.autor ?? '').toLowerCase().includes(texto)
    );

    mostrarLibros(filtrados);
}

campo('buscador').addEventListener('input', filtrarLibros);

campo('cancelar').addEventListener('click', limpiarLibro);

// ==========================================
// MODULO DE USUARIOS
// ==========================================

async function cargarUsuarios() {

    try {

        usuarios = await solicitud('/usuarios');

        filtrarUsuarios();
        actualizarSelectores();

    } catch (error) {

        mostrarMensaje(error.message, 'danger', 'mensajeUsuarios');

    }
}

function mostrarUsuarios(lista) {

    const tabla = campo('tablaUsuarios');

    tabla.replaceChildren();

    lista.forEach(usuario => {

        const fila = document.createElement('tr');

        agregarCelda(fila, usuario.nombre);
        agregarCelda(fila, usuario.matricula);
        agregarCelda(fila, usuario.grupo);
        agregarCelda(fila, usuario.correo);

        agregarAcciones(
            fila,
            () => editarUsuario(usuario._id),
            () => eliminarUsuario(usuario._id)
        );

        tabla.appendChild(fila);

    });
}

campo('formUsuario').addEventListener('submit', async evento => {

    evento.preventDefault();

    const id = campo('usuarioId').value;

    const usuario = {

        nombre: campo('nombreUsuario').value.trim(),
        matricula: campo('matriculaUsuario').value.trim(),
        grupo: campo('grupoUsuario').value.trim(),
        correo: campo('correoUsuario').value.trim()

    };

    try {

        await solicitud(
            id ? '/usuarios/' + id : '/usuarios',
            {
                method: id ? 'PUT' : 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(usuario)
            }
        );

        mostrarMensaje(
            id ? 'Usuario actualizado correctamente'
               : 'Usuario registrado correctamente',
            'success',
            'mensajeUsuarios'
        );

        limpiarUsuario();

        await cargarUsuarios();
        await cargarResumen();
        await cargarPrestamos();

    } catch (error) {

        mostrarMensaje(error.message, 'danger', 'mensajeUsuarios');

    }
});

function editarUsuario(id) {

    const usuario = usuarios.find(item => item._id === id);

    if (!usuario) return;

    campo('usuarioId').value = usuario._id;
    campo('nombreUsuario').value = usuario.nombre;
    campo('matriculaUsuario').value = usuario.matricula;
    campo('grupoUsuario').value = usuario.grupo;
    campo('correoUsuario').value = usuario.correo;

    campo('usuarios').scrollIntoView({
        behavior: 'smooth'
    });
}

async function eliminarUsuario(id) {

    if (!confirm('¿Deseas eliminar este usuario?')) return;

    try {

        await solicitud('/usuarios/' + id, {
            method: 'DELETE'
        });

        mostrarMensaje(
            'Usuario eliminado correctamente',
            'success',
            'mensajeUsuarios'
        );

        limpiarUsuario();

        await cargarUsuarios();
        await cargarResumen();

    } catch (error) {

        mostrarMensaje(error.message, 'danger', 'mensajeUsuarios');

    }
}

function limpiarUsuario() {

    campo('formUsuario').reset();
    campo('usuarioId').value = '';
}

function filtrarUsuarios() {

    const texto = campo('buscarUsuario').value.toLowerCase();

    const filtrados = usuarios.filter(usuario =>
        String(usuario.nombre ?? '').toLowerCase().includes(texto) ||
        String(usuario.matricula ?? '').toLowerCase().includes(texto)
    );

    mostrarUsuarios(filtrados);
}

campo('buscarUsuario').addEventListener('input', filtrarUsuarios);

campo('cancelarUsuario').addEventListener('click', limpiarUsuario);

// ==========================================
// SELECTORES PARA PRESTAMOS
// ==========================================

function actualizarSelectores() {

    const selectorUsuario = campo('usuarioPrestamo');
    const selectorLibro = campo('libroPrestamo');

    const usuarioSeleccionado = selectorUsuario.value;
    const libroSeleccionado = selectorLibro.value;

    selectorUsuario.replaceChildren(
        new Option('Seleccionar estudiante', '')
    );

    selectorLibro.replaceChildren(
        new Option('Seleccionar libro', '')
    );

    usuarios.forEach(usuario => {

        const opcion = new Option(
            usuario.nombre + ' - ' + usuario.matricula,
            usuario._id
        );

        selectorUsuario.add(opcion);

    });

    libros.filter(libro =>
        libro.ejemplares_disponibles > 0
    ).forEach(libro => {

        const opcion = new Option(
            libro.titulo +
            ' (' + libro.ejemplares_disponibles + ' disponibles)',
            libro._id
        );

        selectorLibro.add(opcion);

    });

    selectorUsuario.value = usuarioSeleccionado;
    selectorLibro.value = libroSeleccionado;

    if (selectorUsuario.selectedIndex === -1) {
        selectorUsuario.selectedIndex = 0;
    }

    if (selectorLibro.selectedIndex === -1) {
        selectorLibro.selectedIndex = 0;
    }
}

// ==========================================
// REGISTRAR PRESTAMOS
// ==========================================

campo('formPrestamo').addEventListener('submit', async evento => {

    evento.preventDefault();

    const boton = evento.submitter ||
        campo('formPrestamo').querySelector('button[type="submit"]');

    if (boton.disabled) return;

    const prestamo = {

        id_usuario: campo('usuarioPrestamo').value,
        id_libro: campo('libroPrestamo').value

    };

    if (!prestamo.id_usuario || !prestamo.id_libro) {

        mostrarMensaje(
            'Selecciona un estudiante y un libro',
            'warning',
            'mensajePrestamos'
        );

        return;
    }

    boton.disabled = true;

    try {

        await solicitud('/prestamos', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(prestamo)
        });

        mostrarMensaje(
            'Préstamo registrado correctamente',
            'success',
            'mensajePrestamos'
        );

        campo('formPrestamo').reset();

        await cargarLibros();
        await cargarPrestamos();
        await cargarResumen();

    } catch (error) {

        mostrarMensaje(
            error.message,
            'danger',
            'mensajePrestamos'
        );

    } finally {

        boton.disabled = false;

    }
});

// ==========================================
// HISTORIAL DE PRESTAMOS
// ==========================================

async function cargarPrestamos() {

    try {

        prestamos = await solicitud('/prestamos');

        filtrarPrestamos();

    } catch (error) {

        mostrarMensaje(
            error.message,
            'danger',
            'mensajePrestamos'
        );

    }
}

function formatoFecha(fecha) {

    if (!fecha) return '-';

    const valor = new Date(fecha);

    if (Number.isNaN(valor.getTime())) return '-';

    return valor.toLocaleDateString('es-MX');
}

function mostrarPrestamos(lista) {

    const tabla = campo('tablaPrestamos');

    tabla.replaceChildren();

    if (lista.length === 0) {

        const fila = document.createElement('tr');

        const celda = document.createElement('td');

        celda.colSpan = 7;

        celda.className = 'text-center text-secondary';

        celda.textContent = 'No hay préstamos para mostrar';

        fila.appendChild(celda);

        tabla.appendChild(fila);

        return;
    }

    lista.forEach(prestamo => {

        const fila = document.createElement('tr');

        agregarCelda(
            fila,
            prestamo.id_usuario?.nombre || 'Usuario no disponible'
        );

        agregarCelda(
            fila,
            prestamo.id_libro?.titulo || 'Libro no disponible'
        );

        agregarCelda(
            fila,
            formatoFecha(prestamo.fecha_prestamo)
        );

        agregarCelda(
            fila,
            formatoFecha(prestamo.fecha_limite)
        );

        agregarCelda(
            fila,
            formatoFecha(prestamo.fecha_devolucion)
        );

        const celdaEstado = document.createElement('td');

        const estado = document.createElement('span');

        estado.className = prestamo.estado === 'Activo'
            ? 'badge bg-warning text-dark'
            : 'badge bg-success';

        estado.textContent = prestamo.estado;

        celdaEstado.appendChild(estado);

        fila.appendChild(celdaEstado);

        const acciones = document.createElement('td');

        if (prestamo.estado === 'Activo') {

            const boton = document.createElement('button');

            boton.className = 'btn btn-success btn-sm';

            boton.textContent = 'Devolver';

            boton.onclick = async () => {

                boton.disabled = true;

                try {
                    await devolverPrestamo(prestamo._id);
                } finally {
                    boton.disabled = false;
                }
            };

            acciones.appendChild(boton);

        } else {

            acciones.textContent = 'Finalizado';

        }

        fila.appendChild(acciones);

        tabla.appendChild(fila);

    });
}

// ==========================================
// REGISTRAR DEVOLUCIONES
// ==========================================

async function devolverPrestamo(id) {

    if (!confirm('¿Confirmas la devolución del libro?')) return;

    try {

        await solicitud('/prestamos/' + id + '/devolver', {

            method: 'PUT'

        });

        mostrarMensaje(
            'Devolución registrada correctamente',
            'success',
            'mensajePrestamos'
        );

        await cargarLibros();
        await cargarPrestamos();
        await cargarResumen();

    } catch (error) {

        mostrarMensaje(
            error.message,
            'danger',
            'mensajePrestamos'
        );

    }
}

// ==========================================
// BUSCADOR Y FILTROS DE PRESTAMOS
// ==========================================

function filtrarPrestamos() {

    const texto = campo('buscarPrestamo').value.toLowerCase();

    const estado = campo('filtroEstado').value;

    const filtrados = prestamos.filter(prestamo => {

        const nombre = String(
            prestamo.id_usuario?.nombre ?? ''
        ).toLowerCase();

        const matricula = String(
            prestamo.id_usuario?.matricula ?? ''
        ).toLowerCase();

        const libro = String(
            prestamo.id_libro?.titulo ?? ''
        ).toLowerCase();

        const coincideTexto =
            nombre.includes(texto) ||
            matricula.includes(texto) ||
            libro.includes(texto);

        const coincideEstado =
            !estado || prestamo.estado === estado;

        return coincideTexto && coincideEstado;

    });

    mostrarPrestamos(filtrados);
}

campo('buscarPrestamo').addEventListener(
    'input', filtrarPrestamos
);

campo('filtroEstado').addEventListener(
    'change', filtrarPrestamos
);

// ==========================================
// INICIAR APLICACION
// ==========================================

async function iniciarAplicacion() {

    await cargarResumen();
    await cargarLibros();
    await cargarUsuarios();
    await cargarPrestamos();

}

iniciarAplicacion();
