const params = new URLSearchParams(window.location.search);
const nombre = params.get('nombre_equipo');
const btnVolver = document.getElementById('btn-volver');
if (nombre) {
    btnVolver.href = `/maestro/mestro_detalles.html?nombre_equipo=${encodeURIComponent(nombre)}`;
} else {
    btnVolver.href = '/index.html';
}