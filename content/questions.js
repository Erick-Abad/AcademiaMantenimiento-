(function (root) {
  // Página | pregunta | respuesta | tres distractores
  const banks = {
    'GYE-ENV-ATO-005': `
1|¿Qué activo identifica la cartilla?|Envasadora A|Envasadora B|Lavadora|Llenadora de Línea 3
1|¿En qué línea aplica?|Línea 1|Línea 2|Línea 3|Línea 5
1|¿Quién ejecuta la operación?|Operador de envasadora capacitado|Analista de Calidad|Operador de BBT|Proveedor
1|¿Quién supervisa la operación?|Líder de Producción|Operador de BBT|Analista de laboratorio|Almacén
1|¿Qué busca la cartilla?|Prolongar la vida útil del equipo|Cambiar formato|Medir TPO|Calibrar el Checkmat
2|¿Qué reporte se indica ante una desviación?|5why|Acta de turno|Certificado de esterilización|Registro de formato
2|¿A quién se comunica la desviación?|Especialista del equipo o líder de mantenimiento|Operador de BBT|Proveedor de tapas|Almacén
2|¿Qué canales cita el aviso?|SAP o ManGyber|Acadia o Checkmat|BBT o HMI|Correo o telefonía
2|¿Qué alternativa indica si el enlace falla?|Escanear el QR|Abrir el programa CIP|Usar la cartilla de otra máquina|Consultar Checkmat
3|¿Qué registra la revisión 007?|Revisión anual|Creación|Cambio de imagen|Incorporación inicial del QR
2|¿Qué se incorporó en la revisión 005?|Código QR|Creación del documento|Reducción de tiempo de inspección|Revisión anual`,
    'GYE-ENV-ATO-006': `
1|¿Qué activo identifica la cartilla?|Envasadora B|Envasadora A|Lavadora|Llenadora de Línea 3
1|¿En qué línea aplica?|Línea 1|Línea 2|Línea 3|Línea 5
1|¿Cuál es el objetivo relativo al equipo?|Prolongar su vida útil y mantener eficiencia|Medir TPO|Calibrar Checkmat|Esterilizar filtro
1|¿Quién ejecuta la operación?|Operador de envasadora capacitado|Analista de laboratorio|Operador de BBT|Proveedor
1|¿Quién supervisa?|Líder de Producción|Almacén|Operador de BBT|Analista de laboratorio
2|¿Qué reporte se menciona ante un hallazgo?|5why|TPO|PCC|Registro de formato
2|¿A quién se comunica el hallazgo?|Especialista del equipo o líder de mantenimiento|Operador de BBT|Proveedor de vidrio|Almacén
2|¿Qué canales de aviso figuran?|SAP o ManGyber|CIP o COP|Acadia o Checkmat|BBT o HMI
2|¿Qué alternativa se ofrece si falla el enlace?|Escanear el QR|Abrir Checkmat|Usar la cartilla de A|Abrir programa CIP
2|¿Qué describe la revisión 007?|Revisión anual sin modificaciones|Creación|Cambio de imagen|Incorporación inicial del QR
2|¿En qué actividades puede detectarse la desviación del caso?|Limpieza, inspección, lubricación y ajuste menor|Corte por cerveza|Esterilización de filtro|Cambio de formato`,
    'GYE-ENV-SOP-025': `
1|¿Qué equipos cubre el SOP?|Llenadoras de botellas de Línea 1|Llenadoras de latas de Línea 5|Lavadoras de Línea 3|Pasteurizadores
1|¿Qué procedimiento figura marcado?|Bloqueo y tarjeta de identificación|Espacios confinados|Contención de sustancias peligrosas|Equipo especial
2|¿Qué referencia corresponde al manejo seguro de vidrio?|SOP.MAZ.SAFE.3.2.02.12|VPO.QUAL.3.1.27.00|GYE-ENV-SOP-054|GYE-ENV-SOP-053
2|¿Qué consecuencia se asocia al contacto con corriente residual?|Electrocución|Sordera|Lumbalgia|Cefalalgia
3|¿Qué consecuencia se asocia a ruido mayor de 85 dB?|Sordera|Electrocución|Corte|Atrapamiento
4|¿Qué se debe verificar antes de operar?|Estado operativo de dispositivos de seguridad según el formato|Histórico de aprobación|Registro final de turno|Disposición de tapillas
5|¿Qué actividades de aseo se distinguen?|CIP y COP|HDE y BBT|TPO y PCC|SAM y SAP
5|¿Qué se retira del calderín tras CIP y COP?|Botellas falsas|Tapillas|Tapones de la tolva|Galga
6|¿Qué instrumento conviene revisar para evitar falsas lecturas de presión?|Manómetro|Galga|Checkmat|Sensor de nivel
6|¿Qué suministros se citan en el ajuste de presiones?|Aire, CO₂, agua y vapor|Cerveza, anolito y desinfectante|Aire y lubricante|Agua y soda
7|¿Qué referencia visual se usa para el nivel de cerveza?|Visor del calderín|Tolva de tapas|Checkmat|Codo de recirculación
7|¿Qué provoca la variación excesiva de nivel?|Variación de volumen y botellas mermadas|Desgaste de galga|Cambio de tapa|Cambio de revisión
8|¿En qué punto se posiciona automáticamente el calderín?|Punto 0|Punto 1|Punto 2|Punto 3
9|¿Qué elementos accionan las zapatas de soporte?|Seis cilindros|Guías|Manómetros|Soportes de tolva
10|¿Qué parámetros se verifican para el HDE?|Presión, temperatura y dirección de inyección|Altura y velocidad de cadena|Color y espesor de tapilla|Tiempo de purga
10|¿Qué medición se realiza tras normalizar el envasado?|TPO|QR|Holgura de cadena|Aviso SAP
11|¿Quién entrega las novedades al empezar el turno?|Controlador saliente|Proveedor de botellas|Laboratorio|Acadia
12|¿Qué parámetros aparecen en esta página?|Nivel de calderín y temperatura de cerveza|Presión de vapor y nivel de soda|Color de tapa y temperatura del agua|Presión y tiempo de purga
13|¿Qué instrumento se cita para revisar coronado?|Galga de coronado|Manómetro|Termómetro del calderín|Conductímetro
13|¿Qué equipo verifica rechazo de botellas subllenadas o sin tapa?|Checkmat|HDE|BBT|CIP
14|¿Dónde se anota una novedad en guardas protectoras?|Registro de operación|Histórico documental|Manual HDE|Lista de tapas
14|¿Qué parámetro se registra cada hora en el registro digital?|Conductividad|Altura del coronador|Tolerancia de guías|Holgura de cadena
15|¿A quién se reportan las novedades de operación?|Líder de Producción|Operador de BBT|Proveedor de coronas|Acadia
16|¿Qué son los BBT en el seguimiento?|Tanques de gobierno que suministran cerveza|Botellas de prueba|Bombas de agua caliente|Barras HMI
17|¿Qué se mantiene en la envasadora y su entorno?|Orden y limpieza|QR en cada botella|Modo COP permanente|Inventario de repuestos
18|¿De qué color es el tacho de tapillas citado?|Blanco|Verde|Amarillo|Azul
19|¿Qué se compara ante mal coronado?|Altura real y nominal del coronador|Presión de vapor y aire|Temperatura COP y BBT|Velocidad y lubricación
20|¿Qué procedimiento precede al cambio de formato?|SAM|Checkmat|TPO|COP
21|¿Qué se comprueba antes del ajuste de altura del calderín?|Ingreso de cilindros de cerrojos|Color de tapas|Botellas falsas|Residuos
22|Si se regresan cilindros de soporte, ¿qué se revisa?|Señales de sensores de torres|Galga|Códigos de tapas|Nivel BBT
23|¿Con quién se comunica el operador antes del corte por bebida?|Operador de BBT|Proveedor de tapas|Acadia|Almacén
26|¿Qué máquina entrega las últimas botellas en el corte por envase?|Lavadora|Calderín|Checkmat|BBT
28|¿Qué se verifica en cartones del tipo de tapa?|Código y nomenclatura|Presión y temperatura|Holgura y lubricación|Tiempo y conductividad`,
    'GYE-ENV-SOP-053': `
1|¿Qué proceso cubre el SOP?|COP rutinario|Esterilización de filtro|Restauración HDE|Cambio de formato
1|¿Quiénes verifican el cumplimiento?|Líder de Producción y Analista de Calidad|Operador BBT y almacén|Gerencia y proveedor|Administrador y analista SAP
2|¿Qué documento se cita para preparar la solución?|GYE-ENV-SOP-061|GYE-ENV-SOP-060|GYE-ENV-SOP-054|GYE-ENV-SOP-076
2|¿Qué estado de botonera indica modo COP?|Parpadeante|Apagada|Desconectada|Bloqueada
2|¿Dónde se selecciona INICIO DE COP tras activar la llenadora?|Pantalla del CIP|Checkmat|Panel BBT|Menú del coronador
2|¿Qué concentración de Divosan se imprime?|5 %|2,5 %|10 %|15 %
3|¿Qué transportador se apaga automáticamente?|Salida de la llenadora que ejecuta COP|Entrada general de planta|Salida de almacén|Entrada de lavadora
3|¿Qué bloqueo se designa al detener la máquina?|SAM|PCC|TPO|BBT
3|¿Qué sensor está entre los que se cubren?|Presencia de botellas|Nivel BBT|Lectura de Checkmat|Presión de calderín
4|¿Qué bobina se incluye entre los elementos a proteger?|Activación HDE|Alimentación BBT|Control de pH|Rechazo de vidrio
4|¿Qué se busca retirar con el primer enjuague?|Residuos de cerveza y vidrio|Etiquetas y lubricante|Vapor y aire|Cajas y tapillas
4|¿Qué código se cita para el mando JOG?|GYE-ENV-SOP-659|GYE-ENV-SOP-076|GYE-ENV-SOP-060|GYE-ENV-SOP-054
4|¿Qué equipo aplica la solución desinfectante?|Espumadora|Checkmat|Calibrador|HDE
4|¿Qué tarea figura a cargo de una sola persona?|Cepillado manual|Análisis microbiológico|Validación de códigos de tapa|Revisión anual
4|¿Qué temperatura cita el enjuague caliente?|80 °C|60 °C|70 °C|90 °C
4|¿Qué sucede con la bomba de recirculación al finalizar?|Se apaga automáticamente|Muestrea BBT|Reemplaza al HDE|Esteriliza el filtro
5|¿Qué color distingue cepillos de contacto directo?|Verde|Amarillo|Azul|Blanco
5|¿Qué cepillo se asigna a estrellas, manejos y mesa?|Amarillo largo|Verde largo|Verde corto|Azul corto
5|¿Cuál se asigna al coronador y las boquillas HDE?|Verde corto|Amarillo largo|Verde largo|Azul largo
5|¿Cuál se asigna al tubo de llenado y las tulipas?|Verde largo|Verde corto|Amarillo largo|Azul corto
5|¿Cada cuánto se llevan cepillos a esterilizar?|Cada 15 días|Cada 2 días|Cada 7 días|Cada 30 días
5|Si no enciende la bomba, ¿qué corresponde revisar en la tabla?|Modo automático del COP|QR|Tipo de tapa|Altura de Checkmat
5|Si el agua no calienta, ¿qué se comprueba?|Programa COP activado|Vincha|Salida Checkmat|Manual HDE
5|Si no se dispersa el químico, ¿qué elemento se revisa?|Lanza por fuga o ingreso de aire|Galga|Distribuidor de vacío|Guardas
5|Si no inicia COP en CIP, ¿qué estado se comprueba?|Botonera parpadeando|Tapillas en tacho|Altura nominal|Histórico
5|¿Por qué permanece encendido el sistema durante el COP?|Mantener agua caliente|Medir altura|Habilitar rechazo|Revisar fechas
5|¿En qué condición se requieren baldes y cepillos?|Limpios y en buen estado|Registrados como repuesto|Guardados en BBT|Etiquetados con revisión
6|¿Qué adición registra la revisión 006?|Puntos por ahorro de energía y lubricante|CIP con drenaje|Cambio de código|Control de tapas
6|¿Qué revisión registra la actualización documental final?|007|006|005|004
4|¿Cuánto dura el cepillado manual según esta copia?|14 minutos|2 minutos|4 minutos|8 minutos`,
    'GYE-ENV-SOP-054': `
1|¿Qué tarea estandariza?|Arranque CIP de Línea 1|Corte por botellas|Inspección de coronador|Restauración HDE
1|¿Quién verifica el cumplimiento?|Líder de Producción|Operador BBT|Analista de repuestos|Proveedor
1|¿Qué referencia complementaria figura?|Apertura de suministros de Línea 1|Checkmat|Inspección calderín|LILA B
2|¿Qué código se cita para apertura de suministros?|GYE-ENV-SOP-060|GYE-ENV-SOP-061|GYE-ENV-SOP-053|GYE-ENV-SOP-076
2|¿Qué tres tanques figuran?|Anolito, agua de recirculación y soda|Cerveza, agua estéril y lubricante|Desinfectante, cerveza y agua blanda|Agua, aceite y etanol
2|¿Qué concentración de soda se imprime?|2,5 %|5 %|10 %|15 %
2|¿Qué suministros se citan al revisar alarmas?|Aire, agua y vapor|Aire, cerveza y lubricante|Cerveza, soda y alcohol|Agua, aceite y cerveza
2|¿Qué elementos se inspeccionan por fugas?|Válvulas, tuberías y empaques|Tapas, guías y estrellas|Manómetros, galgas y teclados|Bandas, chucks y rodillos
2|¿Cómo se responde a una fuga detectada?|Aviso inmediato al departamento encargado|Esperar revisión anual|Registrar al final de semana|Cambiar formato
2|¿Por qué se selecciona receta?|El equipo puede hacer CIP y COP|El Checkmat decide el turno|El HDE decide la velocidad|El BBT selecciona tapas
2|¿Qué se instala para preparar la llenadora?|Botellas falsas|Tapas de promoción|Guías Checkmat|Muestras BBT
2|¿Qué elementos se cambian a modo CIP en el panel?|Codos|Galga|Tapas HDE|Sensores de espacio
2|¿Qué SOP se cita para mando JOG?|GYE-ENV-SOP-659|GYE-ENV-SOP-076|GYE-ENV-SOP-053|GYE-ENV-SOP-060
3|¿Qué mensaje del selector se cita?|Arranque externo|Producción nominal|Formato no válido|Corte por envase
3|¿En qué modo se comprueban los selectores?|Automático|Prueba Checkmat|Cambio de formato|Ajuste de coronado
3|¿Qué se busca evitar al abrir parcialmente la válvula de vapor?|Golpe de ariete|Atasco de tapas|Subllenado|Cambio de receta
3|¿Cuánto tiempo cita la purga de condensado?|2 minutos|4 minutos|8 minutos|12 minutos
3|¿De qué agua se toma la muestra?|Última agua de enjuague|Suministro inicial|Lavado de cepillos|Lavado de piso
3|¿Qué análisis menciona el documento?|Microbiológico|Vibracional|Dimensional|Eléctrico
3|¿Qué se despresuriza antes de retirar las botellas falsas?|Cilindros elevadores|Transportador|Tolva|Checkmat
3|¿Cómo se anuncia el movimiento?|En voz alta y clara|Solo por escrito|Mediante QR|Con galga
4|Si no recircula agua, ¿dónde se comprueba el programa CIP?|Tablero y envasadora|Checkmat y HDE|BBT y coronador|SAP y Acadia
4|Si no enciende la bomba, ¿qué señales se revisan?|Codos|Tapas|Cepillos|Guías
4|Si no se accionan las válvulas, ¿qué suministro se verifica?|Aire|Cerveza|Lubricante|Etanol
4|¿Qué elemento puede haber reaccionado si no hay marcha paso a paso?|Guardamotor principal|Galga|Sensor Checkmat|Etiquetadora
4|¿Qué añadió la revisión 005?|Inspección visual de fugas|Eliminación del aviso|Cambio de línea|Actualización de responsable
4|¿Qué añadió la revisión 006?|Revisión de válvula y purga previa al vapor|Muestreo microbiológico|Cartilla LILA|Tolva adicional
4|¿Qué modificó la revisión 007?|Tiempo de apertura de purga de condensado|Altura Checkmat|Color de cepillos|Presión HDE
5|¿Qué registra la revisión 009?|Actualización de fechas y responsable|Creación del estándar|Nuevo mando JOG|Apertura de suministros
4|¿Qué revisión incluyó el SOP de apertura de suministros?|004|003|005|007`,
    'GYE-ENV-SOP-464': `
1|¿Para qué producto se usará el filtro?|Pony Malta|Light 550 cc|Pilsener 600 cc|Agua de recirculación
1|¿En qué línea se sitúa el procedimiento?|Línea 3|Línea 1|Línea 2|Línea 5
1|¿A quién se dirige el alcance?|Operadores Envase|Almacén|Administración Acadia|Laboratorio externo
2|¿Qué funciones figuran en EJECUTA?|Operador Técnico y Líder de Producción|Calidad y almacén|Logística y conductor|BBT y proveedor
2|¿Cuántos filtros iniciales no requieren esterilización?|Dos|Uno|Tres|Cuatro
2|¿Qué se verifica para impedir paso de vapor a esos filtros?|Entrada y salida cerradas|Altura del coronador|Velocidad de máquina|Nivel BBT
3|¿Qué conecta la línea descrita de entrada?|Suministro de vapor y filtro a esterilizar|Calderín y Checkmat|BBT y coronador|Tablero y transporte
3|¿Hacia dónde se dirige la salida del filtro?|Purga|Checkmat|Tanque de cerveza|Tolva
3|¿Desde qué evento se cuenta el tiempo?|Activación del paso de vapor|Inicio de turno|Verificación de EPP|Consulta de historial
3|¿Qué duración figura en la copia?|Una hora|Media hora|Dos horas|Cuatro horas
4|¿Qué suministro se cierra al terminar?|Vapor|Cerveza|Aire de Checkmat|Agua de piso
4|¿Qué se restituye en los dos primeros filtros?|Apertura de entrada y salida|Receta de BBT|Velocidad|Posición de Checkmat
4|¿Qué indica la revisión 002?|Revisión anual sin modificaciones|Cambio de duración|Cambio de producto|Creación del estándar`,
    'GYE-ENV-SWI-049': `
1|¿Qué equipo identifica el título?|Coronador Krones|Bomba HDE|Bloque de válvulas|Calderín
1|¿Qué contradicción debe confirmarse?|El objetivo habla de una bomba y el cuerpo del coronador|La altura de Checkmat|Los colores de cepillos|La revisión de tulipas
1|¿Quién autoriza la tarea según el alcance?|Líder de Mantenimiento|Operador BBT|Calidad|Almacén
2|¿Qué riesgo está ligado a las transmisiones de fuerza?|Atrapamiento o golpe|Dermatitis|Cefalalgia|Electrocución
3|¿Qué condición exige antes de inspeccionar?|Llenadora bloqueada conforme al procedimiento|Producción nominal|CIP en ejecución|Cambio de formato
3|¿Qué cartilla se cita?|SAM & LOTOTO llenadora Línea 3|LILA envasadora A|SAM tulipas Línea 1|CIP Línea 1
4|¿Entre qué equipos va la carrillera?|Alimentador de tapas y coronador|Lavadora y calderín|BBT y CO₂|Filtro y purga
4|¿Qué se verifica respecto del paso de tapas?|Que no se atoren en las uniones|Que se midan con galga de llenado|Que circulen por BBT|Que pasen por CIP
4|¿Qué residuo puede causar atascos?|Restos de metal|Soda|Agua estéril|Anolito
6|¿Dónde se encuentra la cadena de altura?|Parte superior del coronador|BBT|Tapa del calderín|Salida de filtro
6|¿Qué se comprueba en la cadena?|Lubricación y ausencia de corrosión|Concentración de Divosan|Régimen Checkmat|Tipo de botella
7|¿Dónde se sitúan los chucks?|Debajo de los pistones del coronador|Tolva LILA|Salida HDE|Purga de filtro
7|¿Qué función tienen los chucks?|Asentar la botella para coronar|Medir conductividad|Mover sinfín|Alimentar estrella
7|¿Cuándo se cambia un chuck desgastado según la copia?|Antes de producción|Al terminar revisión anual|Durante el muestreo|Tras el corte semanal`,
    'GYE-ENV-SWI-074': `
1|¿Qué parte se cambia según el SWI?|Empaquetadura de goma de la tulipa|Sensor del calderín|Cilindro del coronador|Fuelle
1|¿Qué máquinas están en el alcance?|Envasadoras A y B de Línea 1|Llenadora Línea 3|Llenadoras Línea 5|Lavadoras Línea 2
2|¿Qué cartilla corresponde a la Envasadora A?|BE01.P1.SAM.013|BE01.P1.SAM.014|BE01.P1.LOTOTO.013|BE01.P1.LOTOTO.014
2|¿Qué cartilla corresponde a la Envasadora B?|BE01.P1.SAM.014|BE01.P1.SAM.013|BE01.P1.LOTOTO.013|BE01.P1.LOTOTO.014
2|¿Qué herramienta manual cita el listado?|Gancho tipo C|Galga de coronado|Llave de impacto|Medidor de conductividad
2|¿Qué equipo se enumera junto al gancho?|Prensa|Checkmat|HMI|Medidor TPO
3|¿Entre qué elementos se identifica la deficiencia de sello?|Tulipa y pico de botella|Tapa y calderín|Codo y bomba|Cadena y estrella
3|¿En qué parte se ubica la válvula para intervención?|Posterior|Entrada principal|En Checkmat|En la tolva
3|¿Qué elemento sujeta la tulipa?|Vincha|Galga|Sensor|Codo
4|¿Qué número corresponde a la empaquetadura?|1-126-52-007-0|1-126-52-018-1|1-126-52-095-0|1165645
4|¿Qué número corresponde al anillo de centrado?|1-126-52-095-0|1-126-52-007-0|1-126-52-018-1|1165645
4|¿Qué número corresponde a la posición 2?|1-126-52-018-1|1-126-52-095-0|1-126-52-007-0|1165645
5|¿Hacia dónde va la curva de la vincha según la figura correcta?|Abajo|Arriba|Hacia la entrada|Hacia el operador
5|¿Qué concentración de alcohol cita el cierre?|75 %|70 %|60 %|80 %
6|Si cae la tulipa, ¿qué detalle se revisa?|Posición de la vincha|Nivel de calderín|Galga|Presión HDE
6|¿Qué revisión aparece al final del histórico?|006|005|004|003
1|¿Qué turnos menciona el objetivo?|Arranque, Producción y Corte|Solo Arranque|Solo Producción|Solo Corte
1|¿Quién verifica el cumplimiento?|Líder de Producción|Operador BBT|Proveedor|Analista SAP
1|¿Qué indica sobre condiciones inseguras?|Reportarlas o corregirlas|Esperar revisión anual|Registrarlas al cierre|Pasarlas al proveedor
2|¿Qué se verifica al aplicar SAM?|Todos los pasos de la cartilla del equipo|Código de tapa|Medición TPO|Estado del BBT
3|¿Por qué parte se sostiene la tulipa al liberarla?|Parte inferior|Parte superior|Guía de entrada|Panel HMI
3|¿En qué dirección se retira al quitar la vincha?|Abajo|Arriba|Hacia el BBT|Al costado de Checkmat
4|¿Dónde se confirma el número de parte por cambiar?|Catálogo|Histórico|Panel HMI|QR de LILA
4|¿Qué se desenrosca con la llave de gancho?|Anillo de centrado|Vincha|Sensor|Goma
4|¿Qué se verifica antes de rearmar?|Buen estado de los elementos|Igual color|Número de revisión grabado|Ubicación de BBT
4|¿Dónde se coloca la empaquetadura nueva?|En el anillo metálico|En la vincha|En el panel|En el sensor
5|¿En qué dirección se pone la tulipa en el montaje?|De abajo hacia arriba|De arriba hacia abajo|Desde BBT|En paralelo al transportador
5|¿Qué se coloca después de montar la tulipa?|Vincha de sujeción|Prensa|Sensor BBT|Galga
5|¿Qué se realiza después de desinfectar y retirar el bloqueo según el cierre?|Pruebas respectivas|Cambiar código|Esterilizar cepillos|Tomar muestra CIP
6|¿Qué registra la revisión 005?|Actualización de propiedades y etiquetas|Creación del estándar|Cambio de formato|Modificación del anillo`,
    'GYE-ENV-SWI-097': `
1|¿Qué describe el procedimiento?|Teclas y opciones del HMI|Repuestos HDE|Esterilización|Ajustes de coronador
1|¿Qué tipo de mensajes busca facilitar?|Fallas|Avisos SAP|Códigos Acadia|Reportes de laboratorio
1|¿Qué modo cita como opción a restablecer?|Automático|COP rutinario|Recepción BBT|Corte por envase
2|¿Qué sección encabeza esta página?|Pantalla de visualización|Barra Tab|Menú Krones|Diagnóstico
3|¿Qué zona identifica el encabezado?|Estado de máquina|Barra de teclas|Teclado del sistema|Menú Krones
4|¿Qué barra identifica el encabezado?|Barra Tab|Barra de teclas principal|Barra de transporte|Barra de suministro
5|¿Dónde se ubica la barra de teclas según el encabezado?|Zona principal|Menú de diagnóstico|Estado de máquina|Teclado del sistema
6|¿Qué trata la página «Zona principal»?|Tipos de zona principal|Historial de anomalías|Código de máquina|Preparación CIP
7|¿Qué menú aparece en el encabezado?|Krones|Checkmat|LILA|SAP
8|¿Qué herramientas identifica el apartado?|Calculadora y teclado del sistema|Checkmat y BBT|Presión y caudal|Fuelle y diafragma
9|¿Qué función figura en la última página?|Diagnóstico de máquina|Control dimensional de tulipas|Configuración CIP|Cambio de cadencia
2|En la captura numerada, ¿qué identifica el número 1?|Zona del estado de la máquina|Barra Tab|Zona principal|Barra de las teclas
2|En la captura numerada, ¿qué identifica el número 2?|Barra Tab|Zona principal|Barra de las teclas|Zona de estado
2|En la captura numerada, ¿qué identifica el número 3?|Zona principal|Barra Tab|Barra de las teclas|Zona de estado
2|En la captura numerada, ¿qué identifica el número 4?|Zona específica de máquinas|Zona principal|Barra Tab|Barra de las teclas
2|En la captura numerada, ¿qué identifica el número 5?|Barra de las teclas|Zona específica|Barra Tab|Zona principal
3|Según la nota de la captura, ¿qué muestra la línea de mensajes?|Averías, mensajes, alarmas y avisos actuales|Solo el tipo de producción|Solo favoritos|La calculadora
4|¿Qué ocurre al pulsar la tecla de una tarjeta de registro según la imagen?|Se visualizan otras pantallas|Se modifica el número de revisión|Se abre la calculadora|Se imprime el historial
5|¿Qué identifica el número 1 de la barra ilustrada?|Krones|Producción|Funciones|Tipo
5|¿Qué identifica el número 2 de la barra ilustrada?|Producción|Krones|Tipo|Mensajes
5|¿Qué identifica el número 3 de la barra ilustrada?|Funciones|Producción|Tipo|Mensajes
5|¿Qué identifica el número 4 de la barra ilustrada?|Tipo|Funciones|Producción|Krones
5|¿Qué identifica el número 5 de la barra ilustrada?|Mensajes|Krones|Funciones|Tipo
6|¿Qué se selecciona en la lista ilustrada?|Tipo de producción a realizar|Fecha de vigencia|Referencia del manual|Histórico de alarmas
7|¿Qué identifica el número 1 del menú mostrado?|Activar limpieza de pantalla|Calculadora|Teclado del sistema|Favoritos
7|¿Qué identifica el número 2 del menú mostrado?|Calculadora|Teclado del sistema|Favoritos|Limpieza de pantalla
7|¿Qué identifica el número 3 del menú mostrado?|Teclado del sistema|Calculadora|Favoritos|Limpieza de pantalla
7|¿Qué identifica el número 4 del menú mostrado?|Favoritos|Teclado del sistema|Calculadora|Limpieza de pantalla
9|¿Qué apartado se señala para diagnóstico y programas?|Máquina base|Zona de estado|Barra Tab|Tipo de producción
3|¿Qué color tiene la franja señalada como línea de mensajes?|Amarillo|Verde|Rojo|Gris`,
    'GYE-ENV-SWI-098': `
1|¿Qué componente se sincroniza?|Tornillo sinfín|Cadena del coronador|Bloque de válvulas|Bomba HDE
1|¿Qué líneas figuran en el campo alcance, pendiente de confirmar?|L2, L3 y L5|L6, L7 y L8|Solo L1|Solo L3
1|¿Qué referencia de bloqueo para Línea 2 se cita?|SAM & LOTOTO de llenadora de botellas|SAM de tulipas Línea 1|SOP de mando JOG|LILA B
2|¿Qué se diligencia antes de empezar?|Permiso y evaluación DPA|Certificado y QR|Aviso BBT|Registro TPO
2|¿Qué dos elementos se comparan para verificar sincronismo?|Sinfín y estrella de entrada|Calderín y coronador|Rodillos y taponador|Válvula y purga
2|¿Qué control cita para mover carrusel en la comprobación?|JOG paso a paso|Bomba HDE|Checkmat|Control BBT
3|¿Qué función de interfaz cita para el ajuste?|Ajuste de transferencia|Diagnóstico de filtro|Receta COP|Cambio de galga
3|¿Qué eje corresponde al sinfín?|4|5|2|1
3|¿Qué componente corresponde al eje 5?|Estrella de entrada|Sinfín|Coronador|Calderín
3|¿Con qué se comprueba el sincronismo?|Botella del SKU respectivo|Botella falsa|Galga|Disco de goma
4|Ante alta vibración al entrar una botella, ¿qué se revisa?|Sincronismo con la estrella de entrada|Calibración HDE|Temperatura de cerveza|Altura Checkmat
4|Si hay espacios en la zona, ¿qué indica la tabla?|Receta del transportador por SKU|Presión de vapor|Color del cepillo|Temperatura de anolito
4|Si falta lubricación de entrada, ¿qué se comprueba?|Aspersor de lubricación|Galga|Botonera CIP|Calderín
4|Si caen botellas en el ingreso, ¿qué sensor cita la tabla?|Sensor de espacios|Sensor de tulipa|Sensor de BBT|Sensor de vapor
4|¿Qué líneas aparecen en el motivo del cambio, distinto del alcance?|L6, L7 y L8|L2, L3 y L5|Solo L1|Solo L2`,
    'GYE-ENV-SWI-1016': `
1|¿Cuál es el propósito?|Inspección integral de envasadora|Cambio de empaquetadura|Arranque CIP|Esterilización de filtro
1|¿Con quién se acuerda una reparación inmediata?|Supervisor|Operador BBT|Proveedor|Administrador Acadia
1|¿Qué controles menciona antes de la reparación?|Análisis de riesgo, bloqueo y EPP|TPO y muestreo|Formato y QR|BBT y tapas
2|¿Qué dispositivo aparece para bloqueo?|Candado|Galga|Termómetro|Sensor de nivel
2|¿Qué instrumento de medición figura en herramientas?|Calibrador|Conductímetro|Medidor TPO|Termómetro
2|¿Qué rango se indica para el juego Allen?|1–10 mm|10–24 mm|2–30 mm|4–18 mm
2|¿Qué rango se indica para llaves mixtas?|10–24 mm|1–10 mm|4–18 mm|16–32 mm
3|¿Qué sistema encabeza la página?|Transmisión principal|Manejo de botellas|Distribuidores|Taponador
4|¿Qué fallas se buscan en los taqués?|Traba, fuga de CO₂ o resorte roto|Desgaste de cinta TT|Corrosión del tazón|Falta de aceite en el rodamiento
4|¿Qué componente se revisa por placas de confirmación rotas?|Suspensiones de tulipas|Boquillas HDE|Cilindros de altura|Paletas
5|¿Qué zona de la leva se inspecciona?|Rodadura|Ranura de sensor|Conexión BBT|Purga
5|¿Qué defectos de leva pueden dañar rodillos?|Rayaduras o protuberancias|Cambio de cepillos|Baja temperatura|Falta de etiquetas
5|¿Qué magnitud se registra en la leva?|Espesor|Temperatura|Presión|Conductividad
6|¿Qué se comprueba en agujeros testigo?|Ausencia de fugas de líquido o CO₂|Altura de rodillos|Limpieza de sensores|Paso de tapas
6|¿Qué bomba se asocia con reservorio y prensaestopa?|Vacío|Recirculación COP|Cerveza BBT|Dosificación
7|¿Qué defectos no debería tener el sinfín?|Surcos profundos o deformación de canales|Defecto de color de tapa|Pérdida de CO₂|Resortes partidos
7|¿Qué elemento se levanta para limpiar entrada y salida?|Cadena TT|Paleta|Guía de altura|Tapa de bomba
7|¿Qué se inspecciona junto al rodamiento de bomba de agua?|Cuña de arrastre del tornillo|Palanca de desenganche|Fuelle|Anillo de centrado
8|¿Cómo debe ser la marcha de rodillos y amortiguador?|Suave y sin trabamientos|Intermitente|Con rozamiento|Con holgura visible
8|¿Qué llave se cita para rodillos guía?|Boca corona de 19 mm|Allen de 3 mm|Gancho C|T de 8 mm
8|¿Qué producto se cita para tornillos flojos de rodillos guía?|Loctite 242|Divosan|Anolito|Soda
9|¿A través de qué elemento se pulsan los resortes?|Expulsor de botellas|Distribuidor CO₂|Bomba de vacío|Selector
9|¿Qué defectos no deben tener los platos?|Deformaciones profundas o fisuras|Huellas de alcohol|Nivel alto de cerveza|Fuga de aire de tablero
10|¿Qué busca el pulsado de engranajes?|Holgura en rodamientos|Pérdida de espesor de leva|Subllenado|Desalineación de carrillera
10|¿Qué elemento interno del tubo volteador se verifica?|Sujeción de cuñas|Resortes elevadores|Juntas de CO₂|Sensores de tulipa
10|¿Qué defectos se buscan en paletas agitadoras?|Rotura, desgaste o grietas|Pérdida de presión BBT|Falla HMI|Subllenado
10|¿Qué se verifica en la rueda selectora?|Desgaste de diámetro y excentricidad|Soda|Purga|Altura HDE
10|¿Qué elemento de deslizamiento se inspecciona en canal?|Láminas|Disco de goma|Tuberías|Anillo
11|¿Qué anomalía lista el cuadro final?|Fallo en accionamiento|Falta de presión de dosificación|Mal coronado|Fuga de empaquetadura
11|¿Qué registra la revisión 003?|Actualización de revisión y fecha sin cambios|Creación|Cambio a Línea 1|Retiro de válvulas`,
    'GYE-ENV-SWI-117': `
1|¿Qué frecuencia se indica?|Anual|Semanal|Diaria|Mensual
1|¿Qué duración figura?|1,5 horas|30 minutos|3 horas|8 horas
1|¿Dónde se registra el aviso por hallazgos?|SAP|Checkmat|HMI|BBT
1|¿Qué hallazgo exige especificar los puntos en el checklist?|Corrosión|Cambio de turno|Subllenado|Tapa de promoción
1|¿Qué líneas lista el alcance?|L1, L2, L3 y L5|Solo L1|Solo L3|L6, L7 y L8
2|¿Qué se comprueba en la tapa?|Asegurada, sin tornillos flojos ni fugas|Rechazo Checkmat|Tolva llena|Cadena a igual altura
2|¿Qué elemento de la tapa se revisa por fugas y corrosión?|Válvulas de chapaleta|Chucks|Cepillos COP|Panel HMI
2|¿Qué se cita si se sospecha fuga en conectores neumáticos?|Solución jabonosa|Divosan|Soda|Anolito
2|¿Qué se comprueba en mangueras neumáticas?|Que no estén deterioradas o mal conectadas|Que tengan anillo de centrado|Que se ajusten con gancho C|Que tengan código de formato
2|¿Qué defectos se buscan en tuberías inoxidables?|Corrosión, fisura, desprendimiento o fuga|Atasco de tapas|Subllenado|Cambio de receta
2|¿Qué puntos se observan en el distribuidor de CO₂ y aire?|Testigos y uniones mecánicas|Tolva|Checkmat|Transportador
3|¿Qué se verifica en los sensores?|Fijación, integridad y ausencia de fugas|Altura y color de tapa|Diferencia CIP y COP|Lubricación de cadenas
3|¿Qué control cita la tabla antes de corregir una fuga de CO₂?|Despresurizar el calderín y aplicar bloqueo|Lavar cepillos|Cambiar formato|Abrir catálogo
3|¿Qué accionan los actuadores neumáticos inspeccionados?|Válvulas de chapaleta|Cilindros Checkmat|Paletas|Cadena de altura
4|¿Qué registra la revisión 001?|Creación del procedimiento y checklist|Retiro del checklist|Cambio a Línea 3|Presión nominal`,
    'GYE-ENV-SWI-844': `
1|¿Qué se mantiene según el objetivo?|Bloque de válvulas de llenado|Coronador|Filtro|Sinfín
1|¿Qué requisito de seguridad figura marcado?|Bloqueo y tarjeta de identificación|Espacios confinados|Contención química|Tolerancia de guía
2|¿Dónde se dispone lo clasificado?|Centro de acopio|Calderín|Tazón|Tablero CIP
2|¿Qué funciones figuran entre los ejecutantes?|Operador técnico, técnico y líder de mantenimiento|BBT, logística y almacén|Calidad, proveedor y conductor|Acadia y lavadora
3|¿Qué tamaño tienen las llaves T de tuerca?|8 mm|3 mm|10 mm|14 mm
3|¿Qué tamaño Allen figura?|3 mm|8 mm|10 mm|14 mm
3|¿Qué herramienta se cita para orings?|Extractor de orings|Gancho C|Galga|Flexómetro
3|¿Qué concentración de alcohol figura?|70 %|75 %|60 %|80 %
4|¿Qué repuesto tiene código 1273019?|Membrana|Fuelle|Junta 9×2|Cubierta
4|¿Qué repuesto tiene código 1273039?|Fuelle de teflón|Membrana|Placa|Cojinete
4|¿Qué repuesto tiene código 1273273?|Anillo 9×2|Anillo 24×2|Fuelle|Membrana
4|¿Qué elemento distingue variantes por línea?|Anillo de adaptación|Aspersor|Extractor|Sinfín
5|¿Qué ítem es la placa de distribución?|1|2|20|25
5|¿Qué ítem es el asiento de válvula?|2|1|20|25
5|¿Qué ítem es la cubierta?|20|2|21|24
5|¿Qué ítem es el cojinete?|21|1|20|25
5|¿Qué ítem es la varilla de empuje?|23|20|21|24
5|¿Qué ítem es el fuelle?|24|20|25|21
5|¿Qué ítem es la membrana?|25|20|24|23
6|¿Qué tres bloques se desmontan de la placa?|CO₂, alivio y vacío|Agua, vapor y soda|Aire, lubricante y cerveza|Entrada, salida y retorno
6|¿Qué llave se cita para pernos de sujeción a placa?|Mango T de 8 mm|Allen 3 mm|Gancho C|Galga
7|¿Qué materiales de desgaste se descartan?|Fuelles, juntas y membranas|Cepillos, anillos y galgas|Rodillos, chucks y paletas|Cuñas, sensores y tapillas
7|¿Qué se indica antes del ensamble de elementos?|Desinfección con alcohol al 70 %|Revisión QR|Ajuste Checkmat|Análisis BBT
7|¿Qué se monta primero en la cubierta?|Membrana|Placa|Junta 24×2|Cojinete
8|¿Cuántas juntas 9×2 se colocan en el montaje en placa?|Cinco|Tres|Dos|Siete
8|¿Para qué bloque aplica el ítem 15?|CO₂|Alivio|Vacío|Agua
8|¿Qué fluido se cita en la prueba de funcionamiento?|Aire|Agua de enjuague|Cerveza|Anolito
8|Si el oring está dañado, ¿qué indica la tabla?|Reponer el oring|Reponer la membrana|Cambiar posición|Reponer el fuelle
8|Si hay fuga por fuelle roto, ¿qué indica la tabla?|Reponer el fuelle|Reponer membrana|Cambiar código|Cambiar formato
8|Si hay rebote por bloque mal armado, ¿qué indica la tabla?|Corregir posición del bloque|Aumentar velocidad|Cambiar tulipa|Revisar carrillera`,
    'GYE-ENV-SWI-852': `
1|¿Qué componente se restaura?|Bomba HDE|Cadena|Filtro de aire|Calderín
1|¿Qué máquinas identifica el documento?|Krones A y B de Línea 1|Llenadora de Línea 3|Llenadora de latas Línea 5|Lavadora
1|¿Qué ficha LOTOTO corresponde a la Envasadora A?|BE01.P1.LOTOTO.013|BE01.P1.LOTOTO.014|BE01.P1.SAM.013|BE01.P1.SAM.014
1|¿Qué ficha LOTOTO corresponde a la Envasadora B?|BE01.P1.LOTOTO.014|BE01.P1.LOTOTO.013|BE01.P1.SAM.014|BE01.P1.SAM.013
1|¿Con quién se acuerda una reparación inmediata?|Supervisor|Operador BBT|Proveedor|Administrador Acadia
2|¿De qué color son las cerdas del cepillo citado?|Azules|Verdes|Amarillas|Blancas
2|¿Qué tipo de destornillador figura?|Bornero|Gancho C|Boca corona|Extractor de orings
2|¿Qué conjunto se aborda primero?|Regulador de agua|Cuerpo bomba|Bloque de válvulas|Calderín
3|¿Qué detalle del empaque resalta la nota?|Sentido|Color de tapa|Código SAP|Frecuencia
3|¿Qué elementos se revisan por averías en el regulador?|Diafragmas|Chucks|Estrellas|Cepillos
4|¿Qué se señala antes de retirar pernos del cuerpo?|Posición de tapas 3 y 4|Posición de galga|Posición HMI|Posición BBT
4|¿Qué herramienta cita en este inicio sobre el cuerpo?|Allen 5|Allen 4|T de 8 mm|Gancho C
5|¿Qué componente del cuerpo se revisa por avería?|Diafragma|Guía|Sensor de espacios|Pistón del coronador
5|¿Qué tamaño cita para reemplazar el diafragma del cuerpo?|4 mm|3 mm|5 mm|8 mm
6|¿Qué llave cita para retirar pernos de la tapa 3.1?|Allen 5|Allen 4|Corona 14|Corona 10
6|¿Qué se revisa en el bloque de válvulas?|Limpieza de pilotos y válvula|Alineación de estrella|Oscilación de botella|Conductividad
6|¿Qué corresponde al material 1165645?|Válvula distribuidora|Anillo de centrado|Cepillo azul|Fuelle
7|Ante fuga por empaquetadura, ¿qué se revisa?|Orientación del empaque y ajuste de tornillería|Altura Checkmat y tapa|Nivel de cerveza|Cadena TT
8|¿Qué manual complementario se cita?|Sistema de inyección por alta presión HDE|LILA B|CIP Línea 1|Inspección de coronador
8|¿Qué registra la revisión 00002?|Cambio de nomenclatura a GYE-ENV-SWI-852|Creación de bomba|Creación de bloqueo|Cambio de repuesto
1|¿Qué se requiere además de aplicar el bloqueo?|Permisos, orden de trabajo y DM|Solo QR|Solo registro de turno|Certificado de muestreo
1|¿Qué área figura como afectada?|Mantenimiento de Envasado|Almacén de producto|Logística externa|Laboratorio microbiológico
2|¿Qué se usa para limpiar el exterior de la bomba?|Cepillo y Wypall|Galga y calibre|Anolito y soda|Extractor y prensa
2|¿Qué se marca antes de desmontar el regulador?|Partes y sentido del elemento|Temperatura del monitor|Lote de tapas|Velocidad
2|¿Qué llave cita para pernos de la tapa 1 del regulador?|Allen 4|Allen 3|Allen 5|Allen 8
3|¿Qué llaves corona se citan en el paso 6 del regulador?|10 y 14|4 y 5|6 y 8|13 y 17
4|¿Qué llave cita para pernos de la tapa 2 del regulador?|Allen 4|Allen 3|Allen 5|Allen 8
4|¿Qué operación cierra la restauración del regulador?|Armar el conjunto completo|Ajustar altura de calderín|Activar CIP|Revisar sensores
6|¿Qué se señala antes de desmontar el bloque de válvulas?|Posición del bloque|Nivel de cerveza|Color de cepillos|Revisión del documento
8|¿Qué revisión finaliza el histórico mostrado?|00004|00003|00002|00001`
  };
  if (typeof module === 'object' && module.exports) module.exports = banks;
  else root.AcademiaBanks = banks;
})(globalThis);
