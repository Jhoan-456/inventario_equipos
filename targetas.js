async function actualizarTarjetas() {
    try {
        const res = await fetch('http://localhost:3001/api/equipos');
        const datos = await res.json();

        if (!Array.isArray(datos)) return;

        const total = datos.length;

        // Asignados: equipos que tienen encargado asignado
        const asignados = datos.filter(e => {
            const user = String(e.encargado || '').trim().toUpperCase();
            return user !== '' && user !== 'N/A';
        }).length;

        // Disponibles: equipos con disponibilidad = "Disponible"
        const disponibles = datos.filter(e => {
            const disp = String(e.disponibilidad || '').trim().toLowerCase();
            return disp === 'disponible';
        }).length;

        // Actualizar pantalla
        const elDisp = document.getElementById('disponibles');
        const elAsig = document.getElementById('asigandos');
        const elTotal = document.getElementById('total');

        if (elDisp) elDisp.innerText = disponibles;
        if (elAsig) elAsig.innerText = asignados;
        if (elTotal) elTotal.innerText = total;

    } catch (error) {
        console.error('Error en tarjetas:', error);
    }
}

actualizarTarjetas();