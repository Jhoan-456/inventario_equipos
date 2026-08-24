// numeros_dinamicos.js
function renderizarBotonesPaginacion() {
    const contenedor = document.getElementById('paginacion-dinamica');
    const cuerpo = document.getElementById('cuerpo-tabla');
    if (!contenedor || !cuerpo) return;

    const totalFilas = cuerpo.querySelectorAll('tr').length;
    const totalPaginas = Math.ceil(totalFilas / filasPorPagina);
    
    const botonesPorBloque = 3;
    const bloqueActual = Math.ceil(paginaActual / botonesPorBloque);
    const inicioBloque = (bloqueActual - 1) * botonesPorBloque + 1;
    const finBloque = Math.min(inicioBloque + botonesPorBloque - 1, totalPaginas);

    let html = `<button class="btn-pag" data-page="atras"><</button>`;
    for (let i = inicioBloque; i <= finBloque; i++) {
        const claseActiva = i === paginaActual ? 'active' : '';
        html += `<button class="btn-pag ${claseActiva}" data-page="${i}">${i}</button>`;
    }
    html += `<button class="btn-pag" data-page="adelante">></button>`;
    
    contenedor.innerHTML = html;
    asignarEventosPaginacion();
}

function asignarEventosPaginacion() {
    document.querySelectorAll('.btn-pag').forEach(boton => {
        boton.onclick = (e) => {
            e.preventDefault();
            const accion = boton.getAttribute('data-page');
            const cuerpo = document.getElementById('cuerpo-tabla');
            const totalPaginas = Math.ceil(cuerpo.querySelectorAll('tr').length / filasPorPagina);

            if (accion === 'atras' && paginaActual > 1) {
                paginaActual--;
            } else if (accion === 'adelante' && paginaActual < totalPaginas) {
                paginaActual++;
            } else if (!isNaN(accion)) {
                paginaActual = parseInt(accion);
            }

            aplicarPaginacion(paginaActual);
            renderizarBotonesPaginacion(); // Esto hace que los números cambien (1-3 -> 4-6)
        };
    });
}
function renderizarDatosTargeta(){
    const Disponible = document.getElementById('disponibles');
    const Total_equipos = document.getElementById('total');
    const Asignados = document.getElementById('asigandos');
    

}