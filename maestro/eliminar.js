// 👇 URL de tu API local (MySQL) — antes era SheetDB
const API_URL_DETALLE = 'http://localhost:3001/api/equipos';

async function eliminarEquipo() {
    const confirmacion = confirm("¿Estás seguro de que quieres eliminar este equipo?");
    if (!confirmacion) return;

    const params = new URLSearchParams(window.location.search);
    const nombreBuscado = params.get('nombre_equipo');

    if (!nombreBuscado) {
        mostrarToast("No se encontró el identificador del equipo ❌", true);
        return;
    }

    const urlBorrar = `${API_URL_DETALLE}/${encodeURIComponent(nombreBuscado)}`;
    console.log("Intentando eliminar:", urlBorrar);

    try {
        const respuesta = await fetch(urlBorrar, {
            method: 'DELETE',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });

        const resultado = await respuesta.json();
        console.log("Respuesta del servidor:", resultado);

        if (resultado.deleted && resultado.deleted > 0) {
            mostrarToast("Equipo eliminado con éxito ✅");
            setTimeout(() => window.location.href = '/index.html', 1500);
        } else {
            mostrarToast("La API respondió pero no borró nada ❌ Revisa la consola.", true);
        }

    } catch (error) {
        console.error("Error al eliminar:", error);
        mostrarToast("Error de conexión ❌", true);
    }
}

//-------------------------------------------------
// EXPORTAR EXCEL
//-------------------------------------------------
document.getElementById('exportar_excel').addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    exportarExcel();
});

async function exportarExcel() {
    if (!window.XLSX) {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.bundle.js';
        document.head.appendChild(script);
        await new Promise(resolve => script.onload = resolve);
    }

    const nombre = get('ver-nombre-equipo') || 'equipo';
    const wb = XLSX.utils.book_new();

    // ── COLORES ──────────────────────────────────────────
    const AZUL_OSC = '18375C';
    const AZUL_MED = '3F6291';
    const VERDE = '8EBB1F';
    const GRIS_CLR = 'F2F6FF';
    const BLANCO = 'FFFFFF';

    // ── HELPERS DE ESTILO ────────────────────────────────
    const cell = (v, bg, fontColor, bold, sz, border, align) => ({
        v,
        t: 's',
        s: {
            fill: {
                patternType: 'solid',
                fgColor: {
                    rgb: bg
                }
            },
            font: {
                bold: !!bold,
                color: {
                    rgb: fontColor || '000000'
                },
                sz: sz || 11,
                name: 'Arial'
            },
            alignment: {
                horizontal: align || 'left',
                vertical: 'center',
                wrapText: false
            },
            border: border ? {
                top: {
                    style: 'thin',
                    color: {
                        rgb: 'CCCCCC'
                    }
                },
                bottom: {
                    style: 'thin',
                    color: {
                        rgb: 'CCCCCC'
                    }
                },
                left: {
                    style: 'thin',
                    color: {
                        rgb: 'CCCCCC'
                    }
                },
                right: {
                    style: 'thin',
                    color: {
                        rgb: 'CCCCCC'
                    }
                },
            } : {}
        }
    });

    const titulo = (v) => cell(v, AZUL_OSC, BLANCO, true, 14, true, 'center');
    const seccion = (v) => cell(v, VERDE, AZUL_OSC, true, 11, true, 'left');
    const header = (v) => cell(v, AZUL_MED, BLANCO, true, 10, true, 'center');
    const labelC = (v, par) => cell(v, par ? GRIS_CLR : BLANCO, AZUL_OSC, true, 10, true, 'left');
    const valorC = (v, par) => cell(v || '-', par ? GRIS_CLR : BLANCO, '1A3E68', false, 10, true, 'left');
    const empty = () => cell('', BLANCO, BLANCO, false, 10, false);

    const rows = [
        [titulo('DIAGNÓSTICO DE HARDWARE — HOSPITAL SAN RAFAEL'), empty()],
        [empty(), empty()],

        [seccion('INFORMACIÓN GENERAL'), empty()],
        [header('Campo'), header('Valor')],
        [labelC('Nombre del Dispositivo', true), valorC(nombre, true)],
        [labelC('Numero Serial', false), valorC(get('ver-serial'), false)],
        [labelC('Garantia', true), valorC(get('ver-garantia'), true)],
        [labelC('Fecha de Compra', false), valorC(get('ver-fecha'), false)],
        [labelC('Costo de Compra', true), valorC(get('ver-costo'), true)],
        [labelC('Modelo', false), valorC(get('ver-modelo'), false)],
        [labelC('Marca', true), valorC(get('ver-marca'), true)],
        [labelC('Activo Fijo', false), valorC(get('ver-activo'), false)],
        [empty(), empty()],

        [seccion('ESPECIFICACIONES TÉCNICAS'), empty()],
        [header('Campo'), header('Valor')],
        [labelC('Procesador', true), valorC(get('ver-procesador'), true)],
        [labelC('Memoria RAM', false), valorC(get('ver-ram'), false)],
        [labelC('Almacenamiento', true), valorC(get('ver-almacenamiento'), true)],
        [labelC('Sistema Operativo', false), valorC(get('ver-so'), false)],
        [labelC('Monitor/Display', true), valorC(get('ver-monitor'), true)],
        [labelC('Licencia Windows', false), valorC(get('ver-wind'), false)],
        [labelC('Licencia Office', true), valorC(get('ver-office'), true)],
        [labelC('IPv4', false), valorC(get('ver-ipv4'), false)],
        [labelC('IPv6', true), valorC(get('ver-ipv6'), true)],
        [labelC('MAC', false), valorC(get('ver-mac'), false)],
        [labelC('Targeta de Red', true), valorC(get('ver-red'), true)],
        [labelC('Targeta de Sonido', false), valorC(get('ver-sonido'), false)],
        [empty(), empty()],

        [seccion('ASIGNACIÓN'), empty()],
        [header('Campo'), header('Valor')],
        [labelC('Usuario', true), valorC(get('ver-usuario'), true)],
        [labelC('Cargo', false), valorC(get('ver-cargo'), false)],
        [labelC('Area', true), valorC(get('ver-area'), true)],
    ];

    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{
        wch: 28
    }, {
        wch: 40
    }];
    ws['!rows'] = rows.map((_, i) => ({
        hpt: i === 0 ? 28 : 20
    }));
    ws['!merges'] = [{
            s: {
                r: 0,
                c: 0
            },
            e: {
                r: 0,
                c: 1
            }
        },
        {
            s: {
                r: 2,
                c: 0
            },
            e: {
                r: 2,
                c: 1
            }
        },
        {
            s: {
                r: 13,
                c: 0
            },
            e: {
                r: 13,
                c: 1
            }
        },
        {
            s: {
                r: 26,
                c: 0
            },
            e: {
                r: 26,
                c: 1
            }
        },
    ];

    XLSX.utils.book_append_sheet(wb, ws, nombre.slice(0, 31));
    XLSX.writeFile(wb, `${nombre}.xlsx`);
    mostrarToast('✅ Exportado correctamente');
}

function get(id) {
    return document.getElementById(id)?.innerText?.trim() || '-';
}