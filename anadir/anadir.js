// --- 1. REFERENCIAS A LOS INPUTS ---
const nombre_equipo = document.getElementById('nombre-equipo');
const modelo = document.getElementById('Modelo');
const numero_serie = document.getElementById('numero-serie');
const estado_garantia = document.getElementById('Estado-garantia');
const area = document.getElementById('Area');
const cargo = document.getElementById('Cargo');
const usuario = document.getElementById('Usuario');
const activo_fijo = document.getElementById('Activo-fijo');
const marca = document.getElementById('marca');
const disponibilidad = document.getElementById('Disponibilidad');
const tipo_equipo = document.getElementById('tipo_equipo');
const fecha_compra = document.getElementById('Fecha-compra');
const costo = document.getElementById('costo');
const cpu = document.getElementById('CPU');
const ram = document.getElementById('Ram');
const so = document.getElementById('s.o');
const panta = document.getElementById('panta');
const disco = document.getElementById('disco'); // almacenamiento (ej: 256GB, 1TB)
const licen_win = document.getElementById('Licen-win');
const licen_offic = document.getElementById('Licen-offi');
const ipv4 = document.getElementById('IPV4');
const ipv6 = document.getElementById('IPV6');
const mac = document.getElementById('mac');
const target_red = document.getElementById('Target-red');
const target_sound = document.getElementById('Target-sound');

const btnGuardar = document.querySelector('.btn-guardar-equipo');
const API_URL = 'http://localhost:3001/api/equipos';

// --- 2. MARCAR ERROR ---
function marcarError(input) {
    if (input) input.classList.add('input-error');
}

// --- 3. VALIDAR + GUARDAR ---
async function procesarFormulario(e) {
    if (e) e.preventDefault();

    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));

    let hayErrores = false;

    if (!nombre_equipo?.value.trim()) {
        marcarError(nombre_equipo);
        hayErrores = true;
    }
    if (!activo_fijo?.value.trim()) {
        marcarError(activo_fijo);
        hayErrores = true;
    }
    if (!marca?.value.trim()) {
        marcarError(marca);
        hayErrores = true;
    }
    if (!modelo?.value.trim()) {
        marcarError(modelo);
        hayErrores = true;
    }
    if (!numero_serie?.value.trim()) {
        marcarError(numero_serie);
        hayErrores = true;
    }
    if (!estado_garantia?.value.trim()) {
        marcarError(estado_garantia);
        hayErrores = true;
    }
    if (!area?.value.trim()) {
        marcarError(area);
        hayErrores = true;
    }
    if (!usuario?.value.trim()) {
        marcarError(usuario);
        hayErrores = true;
    }
    if (!cargo?.value.trim()) {
        marcarError(cargo);
        hayErrores = true;
    }
    if (!disponibilidad?.value.trim()) {
        marcarError(disponibilidad);
        hayErrores = true;
    }
    if (!tipo_equipo?.value.trim()) {
        marcarError(tipo_equipo);
        hayErrores = true;
    }
    if (!fecha_compra?.value.trim()) {
        marcarError(fecha_compra);
        hayErrores = true;
    }
    if (!costo?.value.trim()) {
        marcarError(costo);
        hayErrores = true;
    }
    if (!cpu?.value.trim()) {
        marcarError(cpu);
        hayErrores = true;
    }
    if (!ram?.value.trim()) {
        marcarError(ram);
        hayErrores = true;
    }
    if (!so?.value.trim()) {
        marcarError(so);
        hayErrores = true;
    }
    if (!panta?.value.trim()) {
        marcarError(panta);
        hayErrores = true;
    }
    if (!licen_win?.value.trim()) {
        marcarError(licen_win);
        hayErrores = true;
    }
    if (!licen_offic?.value.trim()) {
        marcarError(licen_offic);
        hayErrores = true;
    }
    if (!ipv4?.value.trim()) {
        marcarError(ipv4);
        hayErrores = true;
    }
    if (!mac?.value.trim()) {
        marcarError(mac);
        hayErrores = true;
    }
    if (!target_red?.value.trim()) {
        marcarError(target_red);
        hayErrores = true;
    }
    if (!target_sound?.value.trim()) {
        marcarError(target_sound);
        hayErrores = true;
    }

    if (hayErrores) {
        mostrarToast("Por favor completa los campos marcados en rojo ❌", true);
        return;
    }

    if (btnGuardar) {
        btnGuardar.innerText = "Guardando...";
        btnGuardar.disabled = true;
    }

    try {
        const nuevoEquipo = {
            nombre_dispositivo: nombre_equipo.value,
            modelo: modelo.value,
            marca: marca.value,
            numero_serie: numero_serie.value,
            garantia: estado_garantia.value,
            area: area.value,
            usuario: usuario.value,
            cargo: cargo.value,
            activo_fijo: activo_fijo.value,
            disponibilidad: disponibilidad.value,
            tipo_equipo: tipo_equipo.value,
            fecha_compra: fecha_compra.value,
            costo: costo.value.replace(/\./g, ''),
            almacenamiento: disco ? disco.value : '',
            ram: ram.value,
            procesador: cpu.value,
            sistema_operativo: so.value,
            monitor_display: panta.value,
            licencia_windows: licen_win.value,
            licencia_office: licen_offic.value,
            ipv4: ipv4 ? ipv4.value : '',
            ipv6: ipv6 ? ipv6.value : '',
            mac: mac.value,
            targeta_red: target_red.value,
            targeta_sonido: target_sound.value,
        };

        const respuesta = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(nuevoEquipo)
        });

        const resultado = await respuesta.json();

        if (resultado.created === 1) {
            mostrarToast("¡Equipo guardado exitosamente! ✅");
            setTimeout(() => window.location.href = '/anadir/Anadir_Equipos.html', 1500);
        } else if (resultado.error) {
            mostrarToast("❌ Error: " + resultado.error, true);
        }

    } catch (error) {
        console.error("Error en la petición:", error);
        mostrarToast("Error al guardar. Revisa que el servidor esté corriendo.", true);
    } finally {
        if (btnGuardar) {
            btnGuardar.disabled = false;
            btnGuardar.innerText = "Guardar Equipo";
        }
    }
}

// --- 4. CONECTAR BOTÓN ---
if (btnGuardar) {
    btnGuardar.addEventListener('click', procesarFormulario);
}

function cancelar() {
    window.location.href = '/index.html';
}

function mostrarToast(mensaje, esError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast-detalle' + (esError ? ' toast-error' : '');
    toast.textContent = mensaje;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}
// Formato de miles en el campo costo
const campoCosto = document.getElementById('costo');

if (campoCosto) {
    campoCosto.addEventListener('input', function () {
        // Quitamos todo lo que no sea número
        let valor = this.value.replace(/[^0-9]/g, '');

        // Ponemos las comas cada 3 dígitos
        if (valor) {
            this.value = Number(valor).toLocaleString('es-CO');
        }
    });
}