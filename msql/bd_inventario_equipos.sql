USE gestion_equipos;


CREATE TABLE areas (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    NOMBRE VARCHAR(100) NOT NULL
);

CREATE TABLE marca (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

CREATE TABLE modelo (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    marca_id INT,
    FOREIGN KEY (marca_id) REFERENCES marca(ID)
);

CREATE TABLE tipo_equipo (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL
);

CREATE TABLE tipo_periferico (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

CREATE TABLE encargados (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Cargo VARCHAR(100)
);

CREATE TABLE licencia (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('Windows', 'Office') NOT NULL,
    codigo VARCHAR(150),
    fecha_venc DATE
);

-- Tabla principal: EQUIPOS
CREATE TABLE equipos (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Serial VARCHAR(100) UNIQUE,
    Activo_fijo VARCHAR(100),
    MAC VARCHAR(100),
    IpV4 VARCHAR(100),
    IpV6 VARCHAR(100),
    S_O VARCHAR(100),
    area_id INT,
    encargado_id INT,
    tipo_equipo_id INT,
    modelo_id INT,
    licencia_win_id INT,
    licencia_off_id INT,
    nombre_dispositivo VARCHAR(100),
    garantia VARCHAR(50),
    fecha_compra DATE,
    costo_compra DECIMAL(15,2),
    disponibilidad VARCHAR(50),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (area_id) REFERENCES areas(ID),
    FOREIGN KEY (encargado_id) REFERENCES encargados(ID),
    FOREIGN KEY (tipo_equipo_id) REFERENCES tipo_equipo(ID),
    FOREIGN KEY (modelo_id) REFERENCES modelo(ID),
    FOREIGN KEY (licencia_win_id) REFERENCES licencia(ID),
    FOREIGN KEY (licencia_off_id) REFERENCES licencia(ID)
);

-- Características técnicas (1 a 1 con equipos)
CREATE TABLE caracteristicas_equipo (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT,
    Disco_tipo VARCHAR(100),
    Disco_tamano VARCHAR(100),
    Targeta_de_red VARCHAR(100),
    Cables VARCHAR(100),
    Tipo_targeta_red VARCHAR(100),
    Targeta_sonido VARCHAR(100),
    Ram_tipo VARCHAR(50),
    Lector_disco VARCHAR(50),
    FOREIGN KEY (equipo_id) REFERENCES equipos(ID)
);

-- Config TCP/IPv6 (1 a 1 con equipos)
CREATE TABLE tcp_ipv6 (
    Identificador VARCHAR(100) PRIMARY KEY,
    equipo_id INT,
    Activado TINYINT(1),
    local VARCHAR(100),
    inalambrico VARCHAR(100),
    FOREIGN KEY (equipo_id) REFERENCES equipos(ID)
);

-- Periféricos (1 a muchos con equipos)
CREATE TABLE periferico (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT,
    tipo_periferico_id INT,
    modelo_id INT,
    serial VARCHAR(100),
    es_impresora TINYINT(1),
    Observaciones TEXT,
    FOREIGN KEY (equipo_id) REFERENCES equipos(ID),
    FOREIGN KEY (tipo_periferico_id) REFERENCES tipo_periferico(ID),
    FOREIGN KEY (modelo_id) REFERENCES modelo(ID)
);
ALTER TABLE caracteristicas_equipo 
ADD COLUMN Procesador VARCHAR(150) AFTER equipo_id,
ADD COLUMN Monitor_display VARCHAR(100) AFTER Lector_disco;

SELECT * FROM equipos WHERE nombre_dispositivo = 'NOMBRE_DE_TU_EQUIPO';
SELECT * FROM caracteristicas_equipo WHERE equipo_id = (SELECT ID FROM equipos WHERE nombre_dispositivo = 'NOMBRE_DE_TU_EQUIPO');

ALTER TABLE equipos DROP INDEX Serial;