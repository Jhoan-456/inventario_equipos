const API_URL = 'http://localhost:3001/api/equipos';

// 1. VARIABLE GLOBAL
let datosGlobales = [];

// 2. REFERENCIAS A LOS 3 FILTROS Y LA TABLA
const tabla = document.getElementById('cuerpo-tabla');
const filtroEstado = document.getElementById('expi'); // Estado
const filtroCategoria = document.getElementById('categoria_equipo'); // Categoría
const filtroDispo = document.getElementById('estatus_equipo'); // Disponibilidad

// 3. CARGA DE DATOS
async function cargarInventario() {
    if (!tabla) return;
    try {
        const respuesta = await fetch(API_URL + "?t=" + new Date().getTime());
        datosGlobales = await respuesta.json();
        renderizarTabla(datosGlobales);
    } catch (error) {
        console.error('Error cargando:', error);
        tabla.innerHTML = '<tr><td colspan="12">Error cargando datos. ¿Está corriendo el servidor?</td></tr>';
    }
}

// 4. FUNCIÓN MAESTRA DE FILTRADO
function filtrarDatos() {
    const valEstado = filtroEstado ? filtroEstado.value : 'none';
    const valCategoria = filtroCategoria ? filtroCategoria.value : 'none';
    const valDispo = filtroDispo ? filtroDispo.value : 'none';

    const filtrados = datosGlobales.filter(item => {

        // --- FILTRO 1: ESTADO (Garantía) ---
        if (valEstado !== 'none') {
            const dato = (item.garantia || "").trim();
            if (valEstado === 'Activa' && dato !== 'Activa') return false;
            if (valEstado === 'Exp' && dato !== 'Expirada') return false;
            if (valEstado === 'Exp_pr' && dato !== 'Expira pronto') return false;
        }

        // --- FILTRO 2: CATEGORÍA (Tipo de Equipo) ---
        if (valCategoria !== 'none') {
            const dato = (item.tipo_equipo || "").trim();
            if (valCategoria === 'PCP' && dato !== 'Portatiles') return false;
            if (valCategoria === 'PC' && dato !== 'Escritorio') return false;
            if (valCategoria === 'PCT' && dato !== 'Todo en uno') return false;
            if (valCategoria === 'TABLE' && dato !== 'Tablets') return false;
            if (valCategoria === 'MOBILE' && dato !== 'Telefonos moviles') return false;
            if (valCategoria === 'PRINT' && dato !== 'Impresoras') return false;
        }

        // --- FILTRO 3: DISPONIBILIDAD ---
        if (valDispo !== 'none') {
            const dato = (item.disponibilidad || "").trim();
            if (valDispo === 'en_uso' && dato !== 'En uso') return false;
            if (valDispo === 'dispo' && dato !== 'Disponible') return false;
            if (valDispo === 'Obso' && dato !== 'Obsoleto') return false;
            if (valDispo === 'en_rem' && dato !== 'En remplazo') return false;
            if (valDispo === 'Mante' && dato !== 'Mantenimiento') return false;
            if (valDispo === 'Gara' && dato !== 'Garantia') return false;
        }

        return true;
    });

    renderizarTabla(filtrados);
}

// 5. EVENT LISTENERS
if (filtroEstado) filtroEstado.addEventListener('change', filtrarDatos);
if (filtroCategoria) filtroCategoria.addEventListener('change', filtrarDatos);
if (filtroDispo) filtroDispo.addEventListener('change', filtrarDatos);

// 6. RENDERIZADO — Ahora usando nombres de columna de MySQL (minúsculas, sin espacios)
function renderizarTabla(listaDeDatos) {
    tabla.innerHTML = '';

    if (listaDeDatos.length === 0) {
        tabla.innerHTML = '<tr><td colspan="13" style="text-align:center">No hay coincidencias</td></tr>';
        return;
    }

    listaDeDatos.forEach(item => {
        let claseCss = "status-default";
        let textoGarantia = item.garantia || "Sin datos";
        let estado = textoGarantia.trim();

        if (estado === "Activa") claseCss = "status-activa";
        else if (estado === "Expira pronto") claseCss = "status-pronto";
        else if (estado === "Expirada") claseCss = "status-expirada";

        let textoDisponibilidad = item.disponibilidad || "Sin datos";
        let estado2 = textoDisponibilidad.trim();
        let claseCssDisp = "status-default";

        if (estado2 === "Disponible") claseCssDisp = "status-disp-disponible";
        else if (estado2 === "Mantenimiento") claseCssDisp = "status-disp-mantenimiento";
        else if (estado2 === "En remplazo") claseCssDisp = "status-disp-remplazo";
        else if (estado2 === "Obsoleto") claseCssDisp = "status-disp-obsoleto";
        else if (estado2 === "Garantia") claseCssDisp = "status-disp-garantia";
        else if (estado2 === "En uso") claseCssDisp = "status-disp-en-uso";

        let textodispotivos = item.tipo_equipo || "Sin datos";
        let estado3 = textodispotivos.trim().toLowerCase(); // <- este sirve para poder escribir en minusculas y mayusculas y siempre va a coincidir
        let claseCssDispoti = "icon-default";

        if (estado3 === "escritorio") claseCssDispoti = "pc";
        else if (estado3 === "portatiles") claseCssDispoti = "laptop";
        else if (estado3 === "todo en uno") claseCssDispoti = "display";
        else if (estado3 === "tablets") claseCssDispoti = "tablet";
        else if (estado3 === "telefonos moviles") claseCssDispoti = "phone";
        else if (estado3 === "impresoras") claseCssDispoti = "printer";

        const fila = `
        <tr>
            <td class="acc"><input type="checkbox"></td>
            <td class="nombre_dispo">${item.nombre_dispositivo || ''}</td>
            <td><span class="badge-garantia ${claseCss}">${textoGarantia}</span></td>
            <td>${item.area || ''}</td>
            <td>${item.encargado || ''}</td>
            <td>${item.cargo || ''}</td>
            <td><span class="badge-garantia ${claseCssDisp}">${textoDisponibilidad}</span></td>
            <td>
                <span class="badge-dispositivos" style="display: flex; align-items: center; justify-content: flex-start; gap: 8px; padding: 1rem 1rem;">
                <i class="${claseCssDispoti}"></i>
                <span>${textodispotivos}</span>
                </span>
            </td>
            <td><a href="/maestro/mestro_detalles.html?nombre_equipo=${encodeURIComponent(item.nombre_dispositivo)}"><button class="btn-detalles"><i class="bi--three-dots-vertical"></i></button></a></td>
        </tr>`;
        tabla.innerHTML += fila;
    });

    if (typeof aplicarPaginacion === 'function') {
        aplicarPaginacion(1);
        renderizarBotonesPaginacion();
    }
}

document.addEventListener('DOMContentLoaded', cargarInventario);
async function validacionCampos(fila) {}

// ============================================================
// ACCIONES MASIVAS (Select All + Barra de acciones + Eliminar)
// ============================================================

function actualizarBarra() {
    const barra = document.getElementById('barra-acciones');
    const contador = document.getElementById('contador-seleccionados');
    const checkboxesFilas = document.querySelectorAll('#cuerpo-tabla input[type="checkbox"]');
    const marcados = [...checkboxesFilas].filter(cb => cb.checked);

    if (marcados.length > 0) {
        barra.classList.add('visible');
        contador.textContent = `${marcados.length} seleccionado${marcados.length > 1 ? 's' : ''}`;
    } else {
        barra.classList.remove('visible');
    }

    const selectAll = document.getElementById('selectAll');
    if (selectAll) {
        selectAll.checked = marcados.length === checkboxesFilas.length && checkboxesFilas.length > 0;
    }
}

document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'selectAll') {
        const checkboxesFilas = document.querySelectorAll('#cuerpo-tabla input[type="checkbox"]');
        checkboxesFilas.forEach(cb => cb.checked = e.target.checked);
    }
    actualizarBarra();
});

document.getElementById('btn-cancelar-seleccion').addEventListener('click', () => {
    document.querySelectorAll('#cuerpo-tabla input[type="checkbox"]').forEach(cb => cb.checked = false);
    const selectAll = document.getElementById('selectAll');
    if (selectAll) selectAll.checked = false;
    actualizarBarra();
});

document.getElementById('btn-aplicar-accion').addEventListener('click', async () => {
    const accion = document.getElementById('accion-masiva').value;

    if (!accion) {
        alert('Selecciona una acción primero.');
        return;
    }

    if (accion === 'eliminar') {
        const filasMarcadas = [...document.querySelectorAll('#cuerpo-tabla tr')]
            .filter(fila => fila.querySelector('input[type="checkbox"]')?.checked);

        const nombres = filasMarcadas.map(fila => fila.querySelector('.nombre_dispo')?.textContent.trim()).filter(Boolean);

        if (nombres.length === 0) {
            alert('No se encontraron dispositivos seleccionados.');
            return;
        }

        const confirmar = confirm(`¿Seguro que quieres eliminar ${nombres.length} equipo(s)?\n\n• ${nombres.join('\n• ')}`);
        if (!confirmar) return;

        try {
            for (const nombre of nombres) {
                const res = await fetch(`${API_URL}/${encodeURIComponent(nombre)}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                const resJson = await res.json();
                console.log('Respuesta API para', nombre, ':', resJson);
            }
            mostrarToast(`✅ ${nombres.length} equipo(s) eliminado(s) correctamente.`);
            await cargarInventario();
            actualizarBarra();

        } catch (error) {
            console.error('Error al eliminar:', error);
            mostrarToast('❌ Error: ' + error.message, true);
        }
    }
});

function mostrarToast(mensaje, esError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast-detalle' + (esError ? ' toast-error' : '');
    toast.textContent = mensaje;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ============================================================
// BUSCADOR EN TIEMPO REAL
// ============================================================
const buscador = document.getElementById('buscador');

if (buscador) {
    buscador.addEventListener('input', function () {
        const termino = this.value.trim().toLowerCase();

        if (termino === '') {
            // Si está vacío mostramos todo
            renderizarTabla(datosGlobales);
            return;
        }

        const filtrados = datosGlobales.filter(item => {
            const nombre = (item.nombre_dispositivo || '').toLowerCase();
            const modelo = (item.modelo || '').toLowerCase();
            const serial = (item.Serial || '').toLowerCase();
            const area = (item.area || '').toLowerCase();
            const usuario = (item.encargado || '').toLowerCase();
            const marca = (item.marca || '').toLowerCase();
            const tipo_equipo = (item.tipo_equipo || '').toLowerCase();
            const garantia = (item.garantia || '').toLowerCase();
            const cargo = (item.cargo || '').toLowerCase();
            const disponibilidad = (item.disponibilidad || '').toLowerCase();

            // Devuelve true si alguno de los campos contiene el término
            return nombre.includes(termino) ||
                modelo.includes(termino) ||
                serial.includes(termino) ||
                area.includes(termino) ||
                usuario.includes(termino) ||
                marca.includes(termino) ||
                tipo_equipo.includes(termino) ||
                garantia.includes(termino) ||
                cargo.includes(termino) ||
                disponibilidad.includes(termino);

        });

        renderizarTabla(filtrados);
    });
}