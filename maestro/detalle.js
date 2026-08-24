// 👇 URL de tu API local (MySQL) — antes era SheetDB
const API_URL = 'http://localhost:3001/api/equipos';

let equipoActual = {}; // guardamos los datos del equipo cargado
let modoEdicion = false;

// Mapa: id del TD → columna en MySQL (nombres reales del JOIN en server.js)
const CAMPOS = {
    'ver-serial': 'Serial',
    'ver-garantia': 'garantia',
    'ver-fecha': 'fecha_compra',
    'ver-costo': 'costo_compra',
    'ver-modelo': 'modelo',
    'ver-marca': 'marca',
    'ver-activo': 'Activo_fijo',
    'ver-procesador': 'Procesador',
    'ver-ram': 'Ram_tipo',
    'ver-almacenamiento': 'Disco_tamano',
    'ver-so': 'S_O',
    'ver-monitor': 'Monitor_display',
    'ver-wind': 'licencia_windows',
    'ver-office': 'licencia_office',
    'ver-ipv4': 'IpV4',
    'ver-ipv6': 'IpV6',
    'ver-mac': 'MAC',
    'ver-red': 'Targeta_de_red',
    'ver-sonido': 'Targeta_sonido',
    'ver-area': 'area',
    'ver-usuario': 'encargado',
    'ver-cargo': 'cargo',
    'ver-tipo-equipo': 'tipo_equipo',
};

document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const nombre_equipo = params.get('nombre_equipo');
    if (!nombre_equipo) return;

    try {
        const respuesta = await fetch(`${API_URL}/${encodeURIComponent(nombre_equipo)}`);
        const datos = await respuesta.json();

        if (datos && !datos.error) {
            equipoActual = datos;
            renderVista();

            const linkHistorial = document.getElementById('link-historial');
            if (linkHistorial) {
                linkHistorial.href = `/enlace/tabla-completa.html?nombre_equipo=${encodeURIComponent(equipoActual['nombre_dispositivo'])}`;
            }
        } else {
            mostrarToast('No se encontró el equipo ❌', true);
        }
    } catch (error) {
        console.error("Error cargando detalles", error);
        mostrarToast('Error de conexión con el servidor ❌', true);
    }

    // Botón editar / guardar
    document.getElementById('btn-editar').addEventListener('click', async () => {
        if (!modoEdicion) {
            activarEdicion();
        } else {
            await guardarCambios();
        }
    });

    // Botón cancelar edición
    document.getElementById('btn-cancelar-edicion').addEventListener('click', () => {
        modoEdicion = false;
        renderVista();
        toggleBotones(false);
    });
});

// Renderiza todos los campos como texto plano
function renderVista() {
    setText('ver-nombre-equipo', equipoActual['nombre_dispositivo']);

    for (const [id, columna] of Object.entries(CAMPOS)) {
        const el = document.getElementById(id);
        if (!el) continue;
        let valor = equipoActual[columna];

        // Formateamos fecha si viene en formato ISO completo
        if (columna === 'fecha_compra' && valor) {
            valor = valor.slice(0, 10);
        }

        el.innerHTML = valor || '-';
    }
}

// Convierte cada TD en un input editable
function activarEdicion() {
    modoEdicion = true;
    toggleBotones(true);

    for (const [id, columna] of Object.entries(CAMPOS)) {
        const el = document.getElementById(id);
        if (!el) continue;
        let valor = equipoActual[columna] || '';

        if (columna === 'fecha_compra' && valor) {
            valor = valor.slice(0, 10);
        }

        el.innerHTML = `<input class="input-edicion" data-campo="${columna}" value="${valor}" />`;
    }

    const nombreEl = document.getElementById('ver-nombre-equipo');
    if (nombreEl) {
        nombreEl.innerHTML = `<input class="input-edicion input-nombre" data-campo="nombre_dispositivo" value="${equipoActual['nombre_dispositivo'] || ''}" />`;
    }
}

// Guarda los cambios en MySQL
async function guardarCambios() {
    const inputs = document.querySelectorAll('.input-edicion');
    const cambios = {};

    const permitidosEquipo = ['Serial', 'garantia', 'fecha_compra', 'costo_compra', 'Activo_fijo', 'disponibilidad', 'MAC', 'IpV4', 'IpV6', 'S_O', 'nombre_dispositivo', 'area', 'encargado', 'cargo', 'tipo_equipo', 'modelo', 'marca'];
    const permitidosCaracteristicas = ['Procesador', 'Ram_tipo', 'Disco_tipo', 'Disco_tamano', 'Monitor_display', 'Targeta_de_red', 'Targeta_sonido'];
    const todoPermitido = [...permitidosEquipo, ...permitidosCaracteristicas];

    inputs.forEach(input => {
        const campo = input.dataset.campo;
        if (todoPermitido.includes(campo)) {
            cambios[campo] = input.value;
        }
    });

    const nombreOriginal = equipoActual['nombre_dispositivo'];
    const nombreNuevo = cambios['nombre_dispositivo'] || nombreOriginal;

    try {
        const res = await fetch(`${API_URL}/${encodeURIComponent(nombreOriginal)}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(cambios)
        });

        const result = await res.json();
        console.log('Guardado:', result);

        // 👇 Recargamos con el nombre NUEVO, no el viejo
        const respuesta = await fetch(`${API_URL}/${encodeURIComponent(nombreNuevo)}`);
        equipoActual = await respuesta.json();

        modoEdicion = false;
        renderVista();
        toggleBotones(false);

        mostrarToast('✅ Cambios guardados correctamente');

        // 👇 Si el nombre cambió, actualizamos la URL sin recargar la página
        if (nombreNuevo !== nombreOriginal) {
            const nuevaURL = `/maestro/mestro_detalles.html?nombre_equipo=${encodeURIComponent(nombreNuevo)}`;
            window.history.replaceState(null, '', nuevaURL);
        }

    } catch (error) {
        console.error('Error al guardar:', error);
        mostrarToast('❌ Error al guardar. Revisa la consola.', true);
    }
}

// Alterna visibilidad de botones
function toggleBotones(editando) {
    const btnEditar = document.getElementById('btn-editar');
    const btnCancelar = document.getElementById('btn-cancelar-edicion');

    if (editando) {
        btnEditar.innerHTML = '<i class="ic--baseline-save"></i> Guardar Cambios';
        btnEditar.classList.add('btn-guardar');
        btnCancelar.style.display = 'flex';
    } else {
        btnEditar.innerHTML = '<i class="ic--baseline-edit"></i> Editar Detalles';
        btnEditar.classList.remove('btn-guardar');
        btnCancelar.style.display = 'none';
    }
}

// Toast de notificación
function mostrarToast(mensaje, esError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast-detalle' + (esError ? ' toast-error' : '');
    toast.textContent = mensaje;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function setText(id, texto) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.innerText = texto || '-';
}