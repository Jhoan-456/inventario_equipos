const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'root',
    password: '123456789',
    database: 'gestion_equipos',
    waitForConnections: true,
    connectionLimit: 10,
});

// ════════════════════════════════════════════════
// GET — Todos los equipos
// ════════════════════════════════════════════════
app.get('/api/equipos', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                e.ID, e.nombre_dispositivo, e.Serial, e.Activo_fijo,
                e.MAC, e.IpV4, e.IpV6, e.S_O, e.garantia, e.fecha_compra,
                e.costo_compra, e.disponibilidad,
                a.NOMBRE AS area,
                en.Nombre AS encargado, en.Cargo AS cargo,
                te.Nombre AS tipo_equipo,
                m.nombre AS modelo,
                ma.nombre AS marca
            FROM equipos e
            LEFT JOIN areas a        ON e.area_id = a.ID
            LEFT JOIN encargados en  ON e.encargado_id = en.ID
            LEFT JOIN tipo_equipo te ON e.tipo_equipo_id = te.ID
            LEFT JOIN modelo m       ON e.modelo_id = m.ID
            LEFT JOIN marca ma       ON m.marca_id = ma.ID
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

// ════════════════════════════════════════════════
// GET — Un equipo por nombre
// ════════════════════════════════════════════════
app.get('/api/equipos/:nombre', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                e.*,
                a.NOMBRE AS area,
                en.Nombre AS encargado, en.Cargo AS cargo,
                te.Nombre AS tipo_equipo,
                m.nombre AS modelo,
                ma.nombre AS marca,
                c.Procesador, c.Disco_tipo, c.Disco_tamano, c.Targeta_de_red,
                c.Cables, c.Tipo_targeta_red, c.Targeta_sonido,
                c.Ram_tipo, c.Lector_disco, c.Monitor_display,
                lw.codigo AS licencia_windows,
                lo.codigo AS licencia_office
            FROM equipos e
            LEFT JOIN areas a        ON e.area_id = a.ID
            LEFT JOIN encargados en  ON e.encargado_id = en.ID
            LEFT JOIN tipo_equipo te ON e.tipo_equipo_id = te.ID
            LEFT JOIN modelo m       ON e.modelo_id = m.ID
            LEFT JOIN marca ma       ON m.marca_id = ma.ID
            LEFT JOIN caracteristicas_equipo c ON c.equipo_id = e.ID
            LEFT JOIN licencia lw ON e.licencia_win_id = lw.ID
            LEFT JOIN licencia lo ON e.licencia_off_id = lo.ID
            WHERE e.nombre_dispositivo = ?
        `, [req.params.nombre]);

        if (rows.length === 0) return res.status(404).json({
            error: 'No encontrado'
        });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

// ════════════════════════════════════════════════
// POST — Crear nuevo equipo
// ════════════════════════════════════════════════
app.post('/api/equipos', async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const d = req.body;

        let areaId = null;
        if (d.area) {
            const [r1] = await conn.query('SELECT ID FROM areas WHERE NOMBRE = ?', [d.area]);
            areaId = r1.length > 0 ? r1[0].ID : (await conn.query('INSERT INTO areas (NOMBRE) VALUES (?)', [d.area]))[0].insertId;
        }

        let encargadoId = null;
        if (d.usuario) {
            const [r2] = await conn.query('SELECT ID FROM encargados WHERE Nombre = ?', [d.usuario]);
            encargadoId = r2.length > 0 ? r2[0].ID : (await conn.query('INSERT INTO encargados (Nombre, Cargo) VALUES (?, ?)', [d.usuario, d.cargo]))[0].insertId;
        }

        let marcaId = null;
        if (d.marca) {
            const [r3] = await conn.query('SELECT ID FROM marca WHERE nombre = ?', [d.marca]);
            marcaId = r3.length > 0 ? r3[0].ID : (await conn.query('INSERT INTO marca (nombre) VALUES (?)', [d.marca]))[0].insertId;
        }

        let modeloId = null;
        if (d.modelo) {
            const [r4] = await conn.query('SELECT ID FROM modelo WHERE nombre = ? AND marca_id = ?', [d.modelo, marcaId]);
            modeloId = r4.length > 0 ? r4[0].ID : (await conn.query('INSERT INTO modelo (nombre, marca_id) VALUES (?, ?)', [d.modelo, marcaId]))[0].insertId;
        }

        let tipoEquipoId = null;
        if (d.tipo_equipo) {
            const [r5] = await conn.query('SELECT ID FROM tipo_equipo WHERE Nombre = ?', [d.tipo_equipo]);
            tipoEquipoId = r5.length > 0 ? r5[0].ID : (await conn.query('INSERT INTO tipo_equipo (Nombre) VALUES (?)', [d.tipo_equipo]))[0].insertId;
        }

        let licWinId = null;
        if (d.licencia_windows) {
            const [r6] = await conn.query('INSERT INTO licencia (tipo, codigo) VALUES (?, ?)', ['Windows', d.licencia_windows]);
            licWinId = r6.insertId;
        }

        let licOffId = null;
        if (d.licencia_office) {
            const [r7] = await conn.query('INSERT INTO licencia (tipo, codigo) VALUES (?, ?)', ['Office', d.licencia_office]);
            licOffId = r7.insertId;
        }

        const [result] = await conn.query(`
            INSERT INTO equipos (
                nombre_dispositivo, Serial, garantia, fecha_compra, costo_compra,
                Activo_fijo, disponibilidad, area_id, encargado_id, tipo_equipo_id,
                modelo_id, MAC, IpV4, IpV6, S_O, licencia_win_id, licencia_off_id
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        `, [
            d.nombre_dispositivo, d.numero_serie, d.garantia, d.fecha_compra, d.costo,
            d.activo_fijo, d.disponibilidad, areaId, encargadoId, tipoEquipoId,
            modeloId, d.mac, d.ipv4, d.ipv6, d.sistema_operativo, licWinId, licOffId
        ]);

        const equipoId = result.insertId;

        await conn.query(`
            INSERT INTO caracteristicas_equipo (
                equipo_id, Procesador, Disco_tamano, Ram_tipo,
                Targeta_de_red, Targeta_sonido, Monitor_display
            ) VALUES (?,?,?,?,?,?,?)
        `, [
            equipoId, d.procesador, d.almacenamiento, d.ram,
            d.targeta_red, d.targeta_sonido, d.monitor_display
        ]);

        if (d.ipv6) {
            await conn.query(`
                INSERT INTO tcp_ipv6 (Identificador, equipo_id, Activado)
                VALUES (?, ?, 1)
            `, [d.ipv6 + '-' + equipoId, equipoId]);
        }

        await conn.commit();
        res.json({
            created: 1,
            id: equipoId
        });

    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(500).json({
            error: err.message
        });
    } finally {
        conn.release();
    }
});

// ════════════════════════════════════════════════
// PATCH — Actualizar equipo
// ════════════════════════════════════════════════
app.patch('/api/equipos/:nombre', async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const campos = req.body;

        const [equipoRows] = await conn.query(
            'SELECT ID, area_id, encargado_id FROM equipos WHERE nombre_dispositivo = ?',
            [req.params.nombre]
        );
        if (equipoRows.length === 0) {
            await conn.rollback();
            return res.status(404).json({
                error: 'Equipo no encontrado'
            });
        }
        const equipoId = equipoRows[0].ID;
        const areaIdActual = equipoRows[0].area_id;
        const encIdActual = equipoRows[0].encargado_id;

        // ── Tabla "equipos" ───────────────────────────
        const camposEquipo = ['Serial', 'garantia', 'fecha_compra', 'costo_compra', 'Activo_fijo', 'disponibilidad', 'MAC', 'IpV4', 'IpV6', 'S_O', 'nombre_dispositivo'];
        const setsEquipo = [];
        const valsEquipo = [];
        for (const [key, value] of Object.entries(campos)) {
            if (camposEquipo.includes(key)) {
                setsEquipo.push(`${key} = ?`);
                valsEquipo.push(value);
            }
        }
        if (setsEquipo.length > 0) {
            valsEquipo.push(equipoId);
            await conn.query(`UPDATE equipos SET ${setsEquipo.join(', ')} WHERE ID = ?`, valsEquipo);
        }

        // ── Tabla "caracteristicas_equipo" ────────────
        const camposCaracteristicas = ['Procesador', 'Ram_tipo', 'Disco_tipo', 'Disco_tamano', 'Monitor_display', 'Targeta_de_red', 'Targeta_sonido'];
        const setsCarac = [];
        const valsCarac = [];
        for (const [key, value] of Object.entries(campos)) {
            if (camposCaracteristicas.includes(key)) {
                setsCarac.push(`${key} = ?`);
                valsCarac.push(value);
            }
        }
        if (setsCarac.length > 0) {
            const [carRows] = await conn.query('SELECT ID FROM caracteristicas_equipo WHERE equipo_id = ?', [equipoId]);
            if (carRows.length > 0) {
                valsCarac.push(equipoId);
                await conn.query(`UPDATE caracteristicas_equipo SET ${setsCarac.join(', ')} WHERE equipo_id = ?`, valsCarac);
            } else {
                const colsPresentes = camposCaracteristicas.filter(c => campos[c] !== undefined);
                const cols = ['equipo_id', ...colsPresentes];
                const vals = [equipoId, ...colsPresentes.map(c => campos[c])];
                const placeholders = cols.map(() => '?').join(',');
                await conn.query(`INSERT INTO caracteristicas_equipo (${cols.join(',')}) VALUES (${placeholders})`, vals);
            }
        }

        // ── Tabla "areas" ─────────────────────────────
        if (campos.area) {
            if (areaIdActual) {
                await conn.query('UPDATE areas SET NOMBRE = ? WHERE ID = ?', [campos.area, areaIdActual]);
            } else {
                const [r] = await conn.query('INSERT INTO areas (NOMBRE) VALUES (?)', [campos.area]);
                await conn.query('UPDATE equipos SET area_id = ? WHERE ID = ?', [r.insertId, equipoId]);
            }
        }

        // ── Tabla "encargados" ────────────────────────
        if (campos.encargado || campos.cargo) {
            if (encIdActual) {
                const setsEnc = [];
                const valsEnc = [];
                if (campos.encargado) {
                    setsEnc.push('Nombre = ?');
                    valsEnc.push(campos.encargado);
                }
                if (campos.cargo) {
                    setsEnc.push('Cargo = ?');
                    valsEnc.push(campos.cargo);
                }
                valsEnc.push(encIdActual);
                await conn.query(`UPDATE encargados SET ${setsEnc.join(', ')} WHERE ID = ?`, valsEnc);
            } else {
                const [r] = await conn.query('INSERT INTO encargados (Nombre, Cargo) VALUES (?, ?)', [campos.encargado || '', campos.cargo || '']);
                await conn.query('UPDATE equipos SET encargado_id = ? WHERE ID = ?', [r.insertId, equipoId]);
            }
        }

        // ── Tabla "tipo_equipo" ───────────────────────
        if (campos.tipo_equipo) {
            const [eqData] = await conn.query('SELECT tipo_equipo_id FROM equipos WHERE ID = ?', [equipoId]);
            const tipoId = eqData[0]?.tipo_equipo_id;
            if (tipoId) {
                await conn.query('UPDATE tipo_equipo SET Nombre = ? WHERE ID = ?', [campos.tipo_equipo, tipoId]);
            } else {
                const [r] = await conn.query('INSERT INTO tipo_equipo (Nombre) VALUES (?)', [campos.tipo_equipo]);
                await conn.query('UPDATE equipos SET tipo_equipo_id = ? WHERE ID = ?', [r.insertId, equipoId]);
            }
        }

        // ── Tabla "modelo" ────────────────────────────
        if (campos.modelo) {
            const [eqData] = await conn.query('SELECT modelo_id FROM equipos WHERE ID = ?', [equipoId]);
            const modeloId = eqData[0]?.modelo_id;
            if (modeloId) {
                await conn.query('UPDATE modelo SET nombre = ? WHERE ID = ?', [campos.modelo, modeloId]);
            } else {
                const [r] = await conn.query('INSERT INTO modelo (nombre) VALUES (?)', [campos.modelo]);
                await conn.query('UPDATE equipos SET modelo_id = ? WHERE ID = ?', [r.insertId, equipoId]);
            }
        }

        // ── Tabla "marca" ─────────────────────────────
        if (campos.marca) {
            const [eqData] = await conn.query('SELECT modelo_id FROM equipos WHERE ID = ?', [equipoId]);
            const modeloId = eqData[0]?.modelo_id;
            if (modeloId) {
                const [modData] = await conn.query('SELECT marca_id FROM modelo WHERE ID = ?', [modeloId]);
                const marcaId = modData[0]?.marca_id;
                if (marcaId) {
                    await conn.query('UPDATE marca SET nombre = ? WHERE ID = ?', [campos.marca, marcaId]);
                }
            }
        }

        await conn.commit();
        res.json({
            updated: 1
        });

    } catch (err) {
        await conn.rollback();
        console.error(err);
        res.status(500).json({
            error: err.message
        });
    } finally {
        conn.release();
    }
});

// ════════════════════════════════════════════════
// DELETE — Eliminar equipo
// ════════════════════════════════════════════════
app.delete('/api/equipos/:nombre', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT ID FROM equipos WHERE nombre_dispositivo = ?', [req.params.nombre]);
        if (rows.length === 0) return res.json({
            deleted: 0
        });

        const equipoId = rows[0].ID;
        await pool.query('DELETE FROM caracteristicas_equipo WHERE equipo_id = ?', [equipoId]);
        await pool.query('DELETE FROM tcp_ipv6 WHERE equipo_id = ?', [equipoId]);
        await pool.query('DELETE FROM periferico WHERE equipo_id = ?', [equipoId]);
        await pool.query('DELETE FROM equipos WHERE ID = ?', [equipoId]);

        res.json({
            deleted: 1
        });
    } catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

app.listen(3001, () => {
    console.log('✅ Servidor corriendo en http://localhost:3001');
});