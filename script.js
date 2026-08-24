// 1. Cambiamos const por let para poder modificarlo
let filasPorPagina = 10;
let paginaActual = 1;

// 2. Referencia al SELECT de tu HTML
const selectorFilas = document.getElementById('filtro');

// 3. Función que detecta el cambio en el SELECT
selectorFilas.addEventListener('change', () => {
    // Convertimos el valor del select a número
    // Nota: Si tus valores son "minimo", "medio", etc., los mapeamos:
    const valores = {
        "minimo": 10,
        "ante-minimo": 20,
        "medio": 30,
        "ante-medio": 40,
        "maximo": 50
    };

    filasPorPagina = valores[selectorFilas.value] || 10;

    // Al cambiar la cantidad de filas, reiniciamos a la página 1
    aplicarPaginacion(1);
});

function aplicarPaginacion(numPagina) {
    const cuerpo = document.getElementById('cuerpo-tabla');
    const filas = Array.from(cuerpo.querySelectorAll('tr'));

    if (filas.length === 0) return; // No hay datos todavía

    paginaActual = numPagina;
    const totalFilas = filas.length;
    const inicio = (paginaActual - 1) * filasPorPagina;
    const fin = inicio + filasPorPagina;

    // MOSTRAR U OCULTAR FILAS
    filas.forEach((fila, index) => {
        fila.style.display = (index >= inicio && index < fin) ? '' : 'none';
    });

    // ACTUALIZAR TEXTOS (Usando tus clases de la tabla)
    document.querySelector('.rango-inicio').innerText = inicio + 1;
    document.querySelector('.rango-fin').innerText = Math.min(fin, totalFilas);
    document.querySelector('.total-datos').innerText = totalFilas;

    // ACTUALIZAR BOTÓN ACTIVO
    document.querySelectorAll('.btn-pag').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-page') == paginaActual) btn.classList.add('active');
    });
}

// Configurar los clics en tus botones
document.querySelectorAll('.btn-pag').forEach(boton => {
    boton.addEventListener('click', (e) => {
        e.preventDefault();
        const accion = boton.getAttribute('data-page');
        const cuerpo = document.getElementById('cuerpo-tabla');
        const totalPaginas = Math.ceil(cuerpo.querySelectorAll('tr').length / filasPorPagina);

        if (accion === 'atras') {
            if (paginaActual > 1) aplicarPaginacion(paginaActual - 1);
        } else if (accion === 'adelante') {
            if (paginaActual < totalPaginas) aplicarPaginacion(paginaActual + 1);
        } else if (!isNaN(accion)) { // Si es un número (1, 2, 3)
            aplicarPaginacion(parseInt(accion));
        }
    });
});

function mostrarToast(mensaje, esError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast-detalle' + (esError ? ' toast-error' : '');
    toast.textContent = mensaje;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}