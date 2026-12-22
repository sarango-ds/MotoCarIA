# MotoCarIA

**MotoCarIA** es un prototipo académico de aplicación web progresiva (PWA) para apoyar a conductores de automóviles y motocicletas en el registro de sus vehículos, la organización de mantenimientos y la consulta de información preventiva.

El MVP permite trabajar desde un navegador en computadora o teléfono. Los datos personales de uso se guardan localmente en el navegador y la biblioteca preventiva está disponible para consulta sin conexión después de que la aplicación se haya cargado y almacenado en caché.

> **Importante:** este proyecto es un MVP académico. El módulo denominado “Asistente IA” utiliza un motor local de reglas; no está conectado a un modelo de lenguaje ni ofrece un diagnóstico mecánico profesional. La información de talleres es referencial.

---

## 1. Información del proyecto

| Dato | Descripción |
|---|---|
| Institución | Instituto Superior Tecnológico de Turismo y Patrimonio Yavirac |
| Carrera | Desarrollo de Software |
| Asignatura | Metodologías de Desarrollo de Software |
| Curso | 2-C |
| Período | 2026-2 |
| Docente | MSc. Diego Yánez |

### Integrantes

| Integrante | Responsabilidad principal |
|---|---|
| Aníbal Ismael Sarango Andrango | Coordinación, levantamiento de requisitos y Product Owner |
| Agustín Uchuari | Arquitectura, datos, viabilidad técnica, Scrum Master y desarrollo |
| Owen Lema | Calidad, pruebas, documentación y desarrollo |

## 2. Enlaces del proyecto

- **Repositorio GitHub:** https://github.com/sarango-ds/MotoCarIA
- **Tablero de trabajo Trello:** https://trello.com/b/lQvqduhJ/tareas-de-motocaria
- **Prototipo Figma:** https://www.figma.com/proto/Yyb1YbHmYgLUOKB6Yb5X5A/Sin-t%C3%ADtulo?node-id=0-1&t=oarP5VFDjuymIhpJ-1

## 3. Funcionalidades del MVP

1. **Gestión de vehículos:** registrar y seleccionar vehículos, con datos como tipo, marca, modelo, año, placa y kilometraje.
2. **Historial de mantenimiento:** registrar trabajos realizados, fechas, kilometraje, categorías y costos.
3. **Recordatorios preventivos:** crear recordatorios por fecha o kilometraje y revisar su estado.
4. **Resumen de gastos:** consultar los gastos registrados para el vehículo seleccionado.
5. **Biblioteca preventiva offline:** buscar guías de mantenimiento incluidas en el proyecto y filtrar la información por tipo de vehículo.
6. **Asistente de orientación preventiva:** describir un síntoma para recibir una orientación basada en reglas locales y advertencias de seguridad.
7. **Directorio informativo:** consultar datos referenciales de talleres y números de asistencia incluidos en el archivo de datos.
8. **Respaldo de información:** exportar los datos locales a un archivo JSON e importar un respaldo compatible.

### Alcance y limitaciones

- La aplicación **no utiliza una base de datos centralizada**. Los registros creados por el usuario se guardan en `localStorage` del navegador.
- Los datos no se sincronizan automáticamente entre distintos dispositivos o navegadores.
- La orientación mecánica es una ayuda preliminar basada en reglas; no es una IA generativa ni reemplaza la revisión de un técnico.
- Los talleres y datos de contacto son referenciales y deben verificarse antes de utilizarlos.
- No se incluyen en este MVP integraciones reales con GPS, OBD-II, pagos, autenticación de usuarios ni servicios externos de IA.

---

## 4. Requisitos para ejecutar el proyecto

- **Node.js 18 o superior.**
- npm, que se instala junto con Node.js.
- Un navegador actualizado: Chrome, Edge, Firefox u otro compatible.
- Git, si se desea clonar el repositorio.

No es necesario ejecutar `npm install` para esta versión, porque el MVP utiliza módulos nativos de Node.js y no declara dependencias externas.

## 5. Instalación y ejecución

### Opción A: clonar el repositorio

Abre una terminal (PowerShell, CMD o terminal de VS Code) y ejecuta:

```bash
git clone https://github.com/sarango-ds/MotoCarIA.git
cd MotoCarIA
```

Comprueba que Node.js y npm estén instalados:

```bash
node --version
npm --version
```

Inicia el servidor:

```bash
npm start
```

Cuando aparezca un mensaje similar a:

```text
MotoCarIA MVP corriendo en http://localhost:3000
```

abre esta dirección en el navegador:

**http://localhost:3000**

Para detener el servidor, vuelve a la terminal y presiona `Ctrl + C`.

### Opción B: ejecutar desde una copia descargada

1. Descarga el repositorio desde GitHub usando **Code → Download ZIP**.
2. Extrae el archivo ZIP en una carpeta de tu computadora.
3. Abre esa carpeta en VS Code o en una terminal.
4. Ejecuta `npm start`.
5. Abre `http://localhost:3000` en el navegador.

---

## 6. ¿Cómo se utiliza MotoCarIA?

### 6.1. Inicio y vehículos

1. Abre la sección **Inicio y Vehículos**.
2. Revisa los vehículos de demostración que aparecen al iniciar por primera vez.
3. Selecciona un vehículo para trabajar con él.
4. Para agregar uno propio, utiliza **Registrar vehículo**.
5. Completa el tipo de vehículo, marca, modelo, año, placa y kilometraje.
6. Presiona **Guardar vehículo**.

Los vehículos agregados se guardan en el almacenamiento local del navegador.

### 6.2. Registrar un mantenimiento

1. Selecciona primero el vehículo al que corresponde el trabajo.
2. En la sección de historial, abre el formulario **Registrar mantenimiento**.
3. Ingresa la fecha, kilometraje, categoría, descripción y costo solicitados.
4. Presiona **Agregar al historial**.
5. Revisa el registro en el historial y el resumen de gastos.

Registra valores reales y utiliza el kilometraje correspondiente al vehículo seleccionado.

### 6.3. Crear un recordatorio preventivo

1. Abre el formulario **Nuevo recordatorio**.
2. Escribe el mantenimiento que deseas recordar.
3. Define la fecha o el kilometraje de vencimiento según los campos disponibles.
4. Guarda el recordatorio.
5. Consulta su estado en la sección de recordatorios preventivos.

El motor evalúa los recordatorios según los datos registrados. Es responsabilidad del usuario mantener actualizados el kilometraje y las fechas.

### 6.4. Consultar la biblioteca offline

1. Entra en **Biblioteca Offline**.
2. Escribe una palabra relacionada con el mantenimiento que buscas.
3. Utiliza el filtro de tipo de vehículo cuando corresponda.
4. Abre y revisa la guía que coincida con tu consulta.

La biblioteca se encuentra en `src/data/library.json`. Para que los recursos queden disponibles sin conexión, primero carga la aplicación con internet y permite que el Service Worker almacene los archivos.

### 6.5. Usar el asistente de orientación preventiva

1. Abre **Asistente IA**.
2. Describe el síntoma de forma clara; por ejemplo, indica qué ocurre, cuándo sucede y qué comportamiento observas.
3. Selecciona el tipo de vehículo si la interfaz lo solicita.
4. Presiona **Obtener orientación preventiva**.
5. Lee la respuesta y sus advertencias.

**Advertencia:** el asistente del MVP funciona con reglas locales programadas en `src/lib/maintenanceEngine.js`. No consulta internet ni un modelo de IA externo. Si existe riesgo para los frenos, dirección, neumáticos, sistema eléctrico u otro componente crítico, detén el vehículo en un lugar seguro y solicita una revisión profesional.

### 6.6. Consultar talleres y datos de asistencia

1. Entra en **Talleres y Respaldo**.
2. Revisa el directorio informativo.
3. Verifica por otro medio la vigencia de los datos antes de acudir a un taller o llamar a un número.

El contenido del directorio está en `src/data/workshops.json` y es referencial.

### 6.7. Exportar o importar un respaldo

**Para exportar:**

1. Abre **Talleres y Respaldo**.
2. Selecciona **Exportar respaldo local (JSON)** o **Descargar respaldo .json**.
3. Guarda el archivo en una ubicación segura.

**Para importar:**

1. Selecciona **Importar respaldo (JSON)**.
2. Elige un archivo JSON exportado por MotoCarIA.
3. Espera el mensaje de confirmación o revisa el mensaje de error.

Importar un respaldo reemplaza los datos locales correspondientes. Se recomienda exportar una copia antes de restaurar información.

---

## 7. Pruebas automatizadas

El proyecto utiliza el módulo de pruebas integrado de Node.js (`node:test`).

Para ejecutar las pruebas:

```bash
npm test
```

En la revisión realizada para esta entrega, el resultado fue:

```text
# tests 9
# pass 9
# fail 0
```

Las pruebas cubren validación de vehículos, evaluación de recordatorios, resumen de gastos, búsqueda en la biblioteca, orientación preventiva y validación de respaldos.

---

## 8. Estructura del repositorio

```text
MotoCarIA/
├── README.md
├── package.json
├── server.js
├── src/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── sw.js
│   ├── manifest.webmanifest
│   ├── lib/
│   │   └── maintenanceEngine.js
│   └── data/
│       ├── library.json
│       └── workshops.json
├── tests/
│   └── maintenanceEngine.test.js
├── uml/
│   ├── casos_de_uso.puml
│   ├── actividades.puml
│   └── secuencia.puml
└── docs/
    ├── Equipo_MotoCarIA_EntregaFinal.pdf
    ├── Equipo_MotoCarIA_EntregaFinal.html
    ├── plan_financiero_05.csv
    ├── generar_finanzas.py
    ├── financial_summary.json
    └── anexos/
        ├── A1_Carta_Equipo_y_Roles.md
        ├── A2_Bitacora_Semanal.md
        ├── A3_Registro_Uso_IA.md
        └── A4_Acta_Cierre_y_Checklist.md
```

## 9. Tecnologías utilizadas

- **HTML5:** estructura de las pantallas.
- **CSS3:** diseño adaptable a escritorio y dispositivos móviles.
- **JavaScript (ES Modules):** lógica de la interfaz y funcionalidades.
- **Node.js:** servidor HTTP local y endpoints del MVP.
- **Service Worker:** almacenamiento en caché de recursos para uso offline.
- **Web App Manifest:** configuración para instalar la PWA.
- **localStorage:** persistencia de los datos del usuario en el navegador.
- **JSON:** almacenamiento de la biblioteca, el directorio y los respaldos.
- **Node.js Test Runner:** ejecución de pruebas automatizadas.
- **PlantUML:** elaboración de diagramas UML.

## 10. Endpoints locales

El servidor incluye los siguientes endpoints:

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/health` | Devuelve el estado del servidor y el modo de ejecución. |
| `POST` | `/api/orientar` | Recibe un síntoma y tipo de vehículo, y devuelve orientación preventiva basada en reglas. |

Ejemplo de solicitud al endpoint de orientación:

```bash
curl -X POST http://localhost:3000/api/orientar \
  -H "Content-Type: application/json" \
  -d "{\"symptom\":\"ruido al frenar\",\"vehicleType\":\"auto\"}"
```

---

## 11. Diagramas UML

Los diagramas editables se encuentran en la carpeta `uml/`:

- `casos_de_uso.puml`
- `actividades.puml`
- `secuencia.puml`

Se pueden visualizar con la extensión **PlantUML** en Visual Studio Code o mediante el sitio oficial:

https://www.plantuml.com/plantuml/uml/

## 12. Solución de problemas

| Problema | Posible solución |
|---|---|
| `node` no se reconoce | Instala Node.js 18 o superior y vuelve a abrir la terminal. |
| El puerto 3000 está ocupado | Cierra el proceso que utiliza ese puerto o inicia el servidor con otro puerto. En PowerShell: `$env:PORT=3001; npm start`. Luego abre `http://localhost:3001`. |
| La página no carga | Confirma que el servidor siga activo y que la terminal no muestre errores. |
| Los datos no aparecen en otro equipo | Es normal: los datos se guardan en el navegador y dispositivo donde se registraron. Exporta e importa un respaldo JSON para transferirlos. |
| El modo offline no funciona | Abre primero la aplicación con internet, espera a que cargue y vuelve a probar sin conexión. Comprueba que el navegador permita Service Workers. |
| Un respaldo no se importa | Comprueba que sea un archivo JSON válido exportado desde MotoCarIA. |

## 13. Seguridad y uso responsable

MotoCarIA ofrece información preventiva y herramientas de organización. No debe utilizarse como sustituto de un diagnóstico, reparación o inspección profesional. No conduzcas un vehículo que presente señales de riesgo crítico. Los datos guardados en `localStorage` permanecen en el navegador local; evita utilizar equipos compartidos para almacenar información que no quieras dejar disponible para otros usuarios.

## 14. Estado del proyecto

Esta versión corresponde al **MVP académico** desarrollado para la asignatura. El repositorio contiene el código de la aplicación, servidor local, datos de ejemplo, pruebas automatizadas, diagramas UML y documentación del proyecto. Las integraciones con servicios externos y las funcionalidades de producción que no aparecen implementadas en el código se consideran trabajo futuro y no forman parte de esta versión.
