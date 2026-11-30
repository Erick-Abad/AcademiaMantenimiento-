(function (root) {
  const data = {
  "raw": [
    [
      "¿Cuál es el objetivo del procedimiento?",
      "Garantizar la seguridad durante la intervención",
      "Aumentar la velocidad de llenado",
      "Controlar la calidad de botella",
      "Reducir tiempos de producción"
    ],
    [
      "¿A quiénes aplica el procedimiento?",
      "Empleados y contratistas",
      "Solo operadores",
      "Solo supervisores",
      "Solo electricistas"
    ],
    [
      "¿Cuál es el alcance geográfico indicado?",
      "Mundial",
      "Solo Línea 1",
      "Solo Guayaquil",
      "Solo Ecuador"
    ],
    [
      "¿Dónde consultar las especificaciones particulares de la máquina?",
      "Ficha LOTOTO del equipo",
      "Histórico de revisiones",
      "Tabla ARC",
      "Registro de producción"
    ],
    [
      "¿Qué significa DPA?",
      "Detente, Piensa, Actúa",
      "Detecta, Planifica, Autoriza",
      "Diagnostica, Protege, Actúa",
      "Detente, Protege, Autoriza"
    ],
    [
      "¿Para qué se aplica DPA?",
      "Identificar y evaluar riesgos",
      "Registrar producción",
      "Medir velocidades",
      "Actualizar inventario"
    ],
    [
      "¿Cuándo deben utilizarse los EPP requeridos?",
      "Durante todas las actividades del proceso",
      "Solo al finalizar",
      "Solo durante inspecciones",
      "Solo al iniciar"
    ],
    [
      "¿De qué depende la variación de EPP?",
      "Del equipo que se va a bloquear",
      "Del turno",
      "Del código de usuario",
      "De la fecha de evaluación"
    ],
    [
      "¿Qué recubrimiento indica el guante anticorte nivel 5?",
      "Nitrilo",
      "Poliuretano",
      "Algodón",
      "Cuero"
    ],
    [
      "¿Qué protege el guante TPR?",
      "Dorso contra impactos",
      "Oído",
      "Rostro",
      "Tobillo"
    ],
    [
      "¿Qué materiales indica el otro guante anticorte general?",
      "HPPE o Dyneema",
      "Algodón o cuero",
      "Acero o aluminio",
      "Poliéster o PVC"
    ],
    [
      "¿Qué contiene la gorra antigolpes?",
      "Casco interno",
      "Pantalla facial",
      "Orejeras",
      "Filtro químico"
    ],
    [
      "¿Qué accesorio tiene el casco dieléctrico ilustrado?",
      "Pantalla facial",
      "Manga de protección",
      "Guante TPR",
      "Puntera de acero"
    ],
    [
      "¿Qué recubrimiento tiene el guante de precisión?",
      "Poliuretano (PU)",
      "Nitrilo",
      "Algodón",
      "Dyneema"
    ],
    [
      "¿Qué características tienen las botas ilustradas?",
      "Puntera de acero y suela antideslizante",
      "Puntera textil y suela lisa",
      "Puntera de aluminio y suela lisa",
      "Puntera de algodón y suela lisa"
    ],
    [
      "¿Qué valor indica la camisa ARC Flash 2?",
      "9 cal/cm²",
      "25 cal/cm²",
      "40 cal/cm²",
      "12 cal/cm²"
    ],
    [
      "¿Qué valor indica el pantalón ARC Flash 3?",
      "25 cal/cm²",
      "9 cal/cm²",
      "40 cal/cm²",
      "12 cal/cm²"
    ],
    [
      "¿Qué valor indica la chompa ARC Flash 4?",
      "40 cal/cm²",
      "9 cal/cm²",
      "25 cal/cm²",
      "12 cal/cm²"
    ],
    [
      "¿Qué guante distingue la sección de sustancias peligrosas de la sección de energías neumática, mecánica, vapor y agua?",
      "Nitrilo de protección química",
      "Guante de precisión PU",
      "Guante de algodón",
      "Guante anticorte nivel 5"
    ],
    [
      "¿Qué protección auditiva aparece en ambas secciones de EPP de la página 2?",
      "Orejeras",
      "Casco dieléctrico",
      "Gorra antigolpes",
      "Protector facial"
    ],
    [
      "¿Qué equipo de protección ocular aparece en ambas secciones de la página 2?",
      "Gafas de seguridad",
      "Manga de protección",
      "Orejeras",
      "Guante TPR"
    ],
    [
      "¿Qué energías agrupa el encabezado de EPP de la página 2?",
      "Neumática, mecánica, vapor y agua",
      "Solo eléctrica y química",
      "Solo vapor y eléctrica",
      "Solo agua y química"
    ],
    [
      "¿Qué se revisa si el dispositivo de bloqueo no funciona?",
      "Las condiciones del dispositivo",
      "El registro de producción",
      "El historial de exámenes",
      "La velocidad de llenado"
    ],
    [
      "Si el dispositivo está en mal estado, ¿cuándo se reporta?",
      "Inmediatamente",
      "Al final del mes",
      "En el siguiente turno",
      "En la siguiente auditoría"
    ],
    [
      "¿Qué debe solicitarse si el dispositivo de bloqueo está en mal estado?",
      "El cambio del dispositivo",
      "Un cambio de turno",
      "Un informe de producción",
      "Una actualización de usuario"
    ],
    [
      "¿Qué material indica el pantalón ignífugo general?",
      "100% fibra resistente al fuego",
      "100% cuero",
      "100% nitrilo",
      "100% poliuretano"
    ],
    [
      "¿Qué materiales se indican para el overol tipo jardinero?",
      "Algodón o poliéster/algodón",
      "Nitrilo o acero",
      "Cuero o Dyneema",
      "Poliuretano o aluminio"
    ],
    [
      "¿Cuál es el código del documento estudiado?",
      "GYE-ENV-LOT-014",
      "GYE-ENV-LOT-041",
      "GYE-ENV-LOT-004",
      "GYE-ENV-LOT-104"
    ],
    [
      "¿Qué documento complementario identifica a las personas habilitadas?",
      "Personal autorizado",
      "Histórico de revisiones",
      "Especificaciones ARC",
      "Tabla de anomalías"
    ],
    [
      "¿Dónde indica la copia impresa que se consulta la versión más reciente?",
      "Acadia",
      "Historial del examen",
      "Registro de producción",
      "Tabla de EPP"
    ]
  ],
  "jogRaw": [
    [
      "¿Cuál es el objetivo del JOG CONTROL?",
      "Estandarizar tareas específicas con movimiento paso a paso",
      "Aumentar producción continua",
      "Registrar paradas",
      "Medir calidad"
    ],
    [
      "¿En qué jornadas aplica?",
      "Producción y/o mantenimiento",
      "Solo limpieza",
      "Solo producción",
      "Solo mantenimiento"
    ],
    [
      "¿Cuál es una actividad incluida en el alcance?",
      "Calibración",
      "Despacho comercial",
      "Facturación",
      "Inventario de oficina"
    ],
    [
      "¿Qué se debe revisar para determinar EPP del área?",
      "Matriz de EPP",
      "Histórico de ventas",
      "Plan de producción",
      "Listado de turnos"
    ],
    [
      "¿Qué se debe hacer ante condiciones inseguras?",
      "Reportar y/o corregir",
      "Ignorarlas hasta fin de turno",
      "Registrarlas solo al mes",
      "Continuar sin informar"
    ],
    [
      "¿Qué exige el apartado ambiental?",
      "Correcta clasificación y desalojo",
      "Mezclar residuos",
      "Dejar residuos en el equipo",
      "Registrar únicamente volumen"
    ],
    [
      "¿Qué protección auditiva ilustra la página 2?",
      "Protección auditiva",
      "Protector facial",
      "Guantes",
      "Mangas"
    ],
    [
      "¿Qué protección de brazos figura en la página 2?",
      "Mangas anticorte",
      "Mangas de algodón comunes",
      "Mangas impermeables únicamente",
      "Mangas de soldadura exclusivamente"
    ],
    [
      "¿Qué riesgo aparece en las señales?",
      "Atrapamiento",
      "Radiación ionizante",
      "Explosión nuclear",
      "Radiación ultravioleta"
    ],
    [
      "¿Qué condición del piso se señala?",
      "Resbaloso",
      "Inclinado exclusivamente",
      "Aislante",
      "Caliente"
    ],
    [
      "¿Qué posición debe tener el selector HMI?",
      "2",
      "1",
      "3",
      "0"
    ],
    [
      "¿Qué significa la posición 2 del HMI?",
      "Paso a paso",
      "Producción continua",
      "Apagado general",
      "Modo automático"
    ],
    [
      "¿Qué posición se indica para K2?",
      "2",
      "0",
      "1",
      "3"
    ],
    [
      "¿Qué debe verificarse cuando se abre una puerta?",
      "Que el equipo se detiene",
      "Que aumenta velocidad",
      "Que continúa el movimiento",
      "Que cambia de formato"
    ],
    [
      "¿En qué condición de puertas funciona el Jog Control según el documento?",
      "Puertas de acrílico cerradas",
      "Una puerta abierta",
      "Todas abiertas",
      "Sin importar las puertas"
    ],
    [
      "¿Qué se verifica respecto de otros controles?",
      "Que ninguno pueda mover el equipo",
      "Que todos puedan moverlo",
      "Que solo el HMI alterno lo mueva",
      "Que cualquier mando funcione"
    ],
    [
      "¿A quién se comunica antes del accionamiento?",
      "Personas que intervienen el equipo",
      "Solo personal de ventas",
      "Solo visitantes",
      "Solo personal administrativo"
    ],
    [
      "¿Cómo se señaliza el equipo?",
      "Conos de seguridad y/o señalética de advertencia",
      "Etiquetas de inventario",
      "Carteles de producción",
      "Sin señalización"
    ],
    [
      "¿Dónde deben estar las personas antes del movimiento?",
      "Fuera del equipo",
      "Dentro del equipo",
      "En cualquier lugar",
      "Junto a piezas móviles"
    ],
    [
      "¿Qué deben hacer las personas respecto de su posición?",
      "Dar un paso atrás y quedar a la vista del encargado",
      "Alejarse fuera de su vista",
      "Permanecer dentro",
      "Ubicarse detrás del encargado sin visibilidad"
    ],
    [
      "¿Qué debe poder visualizar el encargado?",
      "Todas las extremidades de las personas",
      "Solo sus manos",
      "Solo sus cascos",
      "Solo sus pies"
    ],
    [
      "¿Cómo se anuncia el inicio del movimiento?",
      "En voz alta y clara",
      "Solo por escrito",
      "Sin aviso",
      "Mediante mensaje al final"
    ],
    [
      "¿Cuántos botones del doble mando indica accionar el documento?",
      "Ambos",
      "Uno solo",
      "Ninguno",
      "Uno alternado"
    ],
    [
      "¿Qué demora de inicio indica el documento?",
      "3 segundos",
      "1 segundo",
      "5 segundos",
      "10 segundos"
    ],
    [
      "¿Cómo se indica cuánto debe girar?",
      "Dedo índice y pulgar",
      "Pulgares arriba con ambas manos",
      "Solo un saludo",
      "Señal de despedida"
    ],
    [
      "¿Qué señal indica detener en posición deseada?",
      "Pulgares arriba con ambas manos",
      "Índice y pulgar indicando distancia",
      "Un pulgar solamente",
      "Señalar el piso"
    ],
    [
      "¿Quién debe autorizar el acceso?",
      "Encargado del Jog Control",
      "Cualquier compañero",
      "Visitante",
      "Personal de oficina"
    ],
    [
      "¿Qué corresponde si se trata de trabajo mayor?",
      "Aplicar bloqueo SAM o LOTOTO",
      "Usar solo el Jog Control",
      "Omitir bloqueo",
      "Sustituir bloqueo por aviso verbal"
    ],
    [
      "¿Cuál es el código del documento?",
      "GYE-ENV-SOP-076",
      "GYE-ENV-LOT-014",
      "GYE-ENV-SOP-067",
      "GYE-ENV-SOP-007"
    ],
    [
      "¿Dónde consultar la versión más reciente?",
      "Acadia",
      "Historial del navegador",
      "Registro de producción",
      "Tabla de EPP"
    ]
  ],
  "lotLessons": [
    [
      "Objetivo y alcance",
      "Comprende para quién aplica",
      "<div class=\"grid\"><div class=\"panel\"><div class=\"big\">◎</div><h3>Objetivo</h3>Establecer requisitos y criterios básicos para la adecuada intervención de maquinarias y equipos, garantizando la seguridad del personal.</div><div class=\"panel\"><div class=\"big\">↔</div><h3>Alcance mundial</h3>Todos los trabajos realizados por empleados y contratistas en las distintas instalaciones.</div></div><div class=\"notice\">Para las especificaciones particulares de una máquina consulta su ficha LOTOTO disponible en el sitio.</div><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>¿Dónde consultar los detalles particulares de la máquina?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;La ficha específica contiene las particularidades.&quot;\">Ficha LOTOTO del equipo</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;La ficha específica contiene las particularidades.&quot;\">Histórico de revisiones</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div>"
    ],
    [
      "DPA",
      "Tres acciones para prevenir riesgos",
      "<p>Durante todas las actividades se deben utilizar estrictamente los EPP requeridos y aplicar DPA para identificar y evaluar los riesgos asociados.</p><div class=\"grid\"><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Detente: primera acción de DPA.\">01 · DETENTE<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Piensa: segunda acción de DPA.\">02 · PIENSA<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Actúa: tercera acción de DPA.\">03 · ACTÚA<br><small>Toca para descubrir</small></button></div><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>¿Cuál es la finalidad de DPA?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;DPA se aplica para identificar y evaluar riesgos.&quot;\">Identificar y evaluar riesgos</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;DPA se aplica para identificar y evaluar riesgos.&quot;\">Registrar la producción</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div>"
    ],
    [
      "EPP generales",
      "Explora los equipos de protección",
      "<img class=\"photo\" src=\"assets/general.png\" alt=\"Ejemplos de equipos de protección personal\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small><p>El EPP varía según el equipo a bloquear. Explora las imágenes originales y descubre las características.</p><div class=\"grid\"><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Fibra HPPE con recubrimiento de nitrilo.\">Guante anticorte nivel 5<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Protección dorsal contra impacto.\">Guante TPR<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"HPPE o Dyneema.\">Guante anticorte<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Bump Cap con casco interno.\">Gorra antigolpes<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Con pantalla facial (visor).\">Casco dieléctrico<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Algodón tratado o fibra inherentemente resistente al fuego.\">Camisa ignífuga<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"100% fibra resistente al fuego.\">Pantalón ignífugo<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Algodón o poliéster/algodón.\">Overol jardinero<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Recubrimiento de poliuretano (PU).\">Guante de precisión<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Puntera de acero y suela antideslizante.\">Botas de seguridad<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Manga de protección.\">Manga<br><small>Toca para descubrir</small></button></div>"
    ],
    [
      "Protección ARC",
      "Descubre los tres valores técnicos",
      "<div class=\"grid\"><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"9 cal/cm²\">Camisa · ARC Flash 2<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"25 cal/cm²\">Pantalón · ARC Flash 3<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"40 cal/cm²\">Chompa · ARC Flash 4<br><small>Toca para descubrir</small></button></div><div class=\"notice\">Valores reproducidos del PDF. No constituyen una selección de EPP para una tarea específica.</div><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>¿Qué valor indica el documento para la chompa?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;Chompa ARC Flash 4: 40 cal/cm².&quot;\">9 cal/cm²</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;Chompa ARC Flash 4: 40 cal/cm².&quot;\">25 cal/cm²</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;Chompa ARC Flash 4: 40 cal/cm².&quot;\">40 cal/cm²</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div>"
    ],
    [
      "Bloqueo de energías",
      "Neumática, mecánica, vapor y agua",
      "<img class=\"photo\" src=\"assets/energia.png\" alt=\"EPP para bloqueo de energía neumática, mecánica, vapor y agua\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small><div class=\"grid\"><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Guante anticorte nivel 5</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Guante anticorte dorsal TPR</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Manga de protección</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Gorra antigolpes</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Gafas de seguridad</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Orejeras</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Protector facial</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Botas de seguridad</strong></div></div>"
    ],
    [
      "Sustancias peligrosas",
      "Compara los equipos de protección",
      "<img class=\"photo\" src=\"assets/quimica.png\" alt=\"EPP para bloqueo de sustancias peligrosas\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small><div class=\"grid\"><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Guante de nitrilo protección química</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Guante anticorte dorsal TPR</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Manga de protección</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Gorra antigolpes</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Gafas de seguridad</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Orejeras</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Protector facial</strong></div><div class=\"tile\" style=\"min-height:65px\"><strong>✓ Botas de seguridad</strong></div></div><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>¿Qué guante aparece específicamente en esta sección?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;La sección incluye el guante de nitrilo de protección química.&quot;\">Guante de nitrilo protección química</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;La sección incluye el guante de nitrilo de protección química.&quot;\">Guante de precisión PU</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div>"
    ],
    [
      "Anomalías",
      "Resuelve una situación real",
      "<div class=\"notice\"><strong>CASO:</strong> El dispositivo para realizar el bloqueo no funciona.</div><div class=\"grid\"><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Las condiciones del dispositivo de bloqueo.\">1 · ¿Qué revisar?<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Reportar inmediatamente al departamento correspondiente.\">2 · Si está en mal estado<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"El cambio del dispositivo.\">3 · ¿Qué solicitar?<br><small>Toca para descubrir</small></button></div><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>El dispositivo está en mal estado. ¿Qué corresponde?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;El reporte debe ser inmediato y se debe solicitar el cambio.&quot;\">Esperar al siguiente turno</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;El reporte debe ser inmediato y se debe solicitar el cambio.&quot;\">Reportar inmediatamente y solicitar el cambio</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div>"
    ],
    [
      "Fuente y revisión",
      "Consulta el documento original",
      "<p>Documento GYE-ENV-LOT-014 · Colección Guayaquil Beer · Propietario Freddy Omar Marquez Silva. Revisión 005, 19/11/2026; aprobador Lenin Fernando Salinas Tamayo. Fecha de vigencia impresa: 12/05/2027; debe verificarse antes de uso oficial.</p><div class=\"notice\">Los cuatro anexos se referencian pero no están incluidos: personal autorizado, árbol de decisión, ficha LOTOTO llenadora B y SAM de envasadora. No se enseñan pasos de bloqueo específicos sin esos anexos.</div><p><a href=\"https://ab-inbev.acadia.sysalli.com/browse/GYE-ENV-LOT-014/es-mx\" target=\"_blank\" rel=\"noopener\">Consultar versión oficial en Acadia</a></p><details><summary>Ver página original 1</summary><img class=\"photo\" src=\"assets/pagina-1.png\" alt=\"Página 1 del documento original\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small></details><details><summary>Ver página original 2</summary><img class=\"photo\" src=\"assets/pagina-2.png\" alt=\"Página 2 del documento original\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small></details><details><summary>Ver página original 3</summary><img class=\"photo\" src=\"assets/pagina-3.png\" alt=\"Página 3 del documento original\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small></details>"
    ]
  ],
  "jogLessons": [
    [
      "Propósito y alcance",
      "Página 1 · cuándo aplica",
      "<div class=\"panel\"><h3>Movimiento paso a paso</h3>El objetivo es estandarizar tareas específicas que requieren movimiento de la máquina o parte de ella en estado encendido mediante JOG CONTROLS.</div><div class=\"grid\"><div class=\"tile\" style=\"min-height:70px\"><strong>Trabajos</strong></div><div class=\"tile\" style=\"min-height:70px\"><strong>Cambios de formatos o elementos</strong></div><div class=\"tile\" style=\"min-height:70px\"><strong>Acción mecánica</strong></div><div class=\"tile\" style=\"min-height:70px\"><strong>Montaje y desmontaje</strong></div><div class=\"tile\" style=\"min-height:70px\"><strong>Calibración</strong></div><div class=\"tile\" style=\"min-height:70px\"><strong>Reparación</strong></div><div class=\"tile\" style=\"min-height:70px\"><strong>Ajustes</strong></div></div><p>Aplica a intervenciones en máquinas con jog durante producción y/o mantenimiento en todas las líneas de envasado; aplicable a todas las funciones.</p><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>¿En qué jornadas aplica?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;El alcance comprende ambas jornadas.&quot;\">Solo producción</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;El alcance comprende ambas jornadas.&quot;\">Producción y/o mantenimiento</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div>"
    ],
    [
      "Seguridad y ambiente",
      "Páginas 1–2 · reconoce los requisitos",
      "<p>Usar estrictamente todos los EPP requeridos, evitar actos inseguros y reportar y/o corregir condiciones inseguras. Observar la disposición de aspectos ambientales, su correcta clasificación y desalojo.</p><img class=\"photo\" src=\"assets/jog-epp.png\" alt=\"EPP originales del procedimiento\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small><div class=\"grid\"><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"EPP ilustrado en página 2; revisar matriz del área.\">Protección auditiva<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"EPP ilustrado en página 2; revisar matriz del área.\">Casco<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"EPP ilustrado en página 2; revisar matriz del área.\">Gafas de seguridad<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"EPP ilustrado en página 2; revisar matriz del área.\">Botas de seguridad<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"EPP ilustrado en página 2; revisar matriz del área.\">Guantes anticorte<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"EPP ilustrado en página 2; revisar matriz del área.\">Mangas anticorte<br><small>Toca para descubrir</small></button></div><div class=\"notice\">Revisar la matriz de EPP del área donde se realizará la actividad.</div>"
    ],
    [
      "Reconoce los riesgos",
      "Página 2 · señales originales",
      "<img class=\"photo\" src=\"assets/jog-riesgos.png\" alt=\"Cinco señales de riesgos\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small><div class=\"grid\"><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Riesgo señalado en la página 2.\">⚠ Caídas<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Riesgo señalado en la página 2.\">⚠ Riesgo ergonómico<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Riesgo señalado en la página 2.\">⚠ Cuidado con las manos<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Riesgo señalado en la página 2.\">⚠ Atrapamiento<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Riesgo señalado en la página 2.\">⚠ Piso resbaloso<br><small>Toca para descubrir</small></button></div><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>¿Qué riesgo figura en el documento?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;El atrapamiento aparece entre los principales riesgos.&quot;\">Atrapamiento</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;El atrapamiento aparece entre los principales riesgos.&quot;\">Radiación ionizante</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div>"
    ],
    [
      "Configuración y verificación",
      "Página 3 · cinco verificaciones",
      "<div class=\"grid\"><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Colocar selector del panel colgante HMI en posición 2 (paso a paso).\">PASO 1 · Toca para revelar<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Colocar selector del tablero donde está conectado el control K2 en posición 2.\">PASO 2 · Toca para revelar<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Verificar que el equipo se detiene si alguna puerta se abre.\">PASO 3 · Toca para revelar<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Verificar que el Jog Control no funciona con puertas abiertas; solo con puertas de acrílico cerradas.\">PASO 4 · Toca para revelar<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Verificar que ningún otro control pueda poner en movimiento el equipo.\">PASO 5 · Toca para revelar<br><small>Toca para descubrir</small></button></div><details><summary>Ver secuencia completa</summary><ol><li>Colocar selector del panel colgante HMI en posición 2 (paso a paso).</li><li>Colocar selector del tablero donde está conectado el control K2 en posición 2.</li><li>Verificar que el equipo se detiene si alguna puerta se abre.</li><li>Verificar que el Jog Control no funciona con puertas abiertas; solo con puertas de acrílico cerradas.</li><li>Verificar que ningún otro control pueda poner en movimiento el equipo.</li></ol></details><h3>Llenadora A</h3><img class=\"photo\" src=\"assets/jog-a.png\" alt=\"Fotografías llenadora A\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small><h3>Llenadora B</h3><img class=\"photo\" src=\"assets/jog-b.png\" alt=\"Fotografías llenadora B\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>¿Qué debe ocurrir si una puerta se abre?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;El documento exige verificar la detención.&quot;\">El equipo se detiene</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;El documento exige verificar la detención.&quot;\">El equipo continúa</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div>"
    ],
    [
      "Antes del movimiento",
      "Página 4 · comunicación y condiciones",
      "<div class=\"grid\"><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Comunicar a las personas que intervienen el equipo.\">PASO 1 · Toca para revelar<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Señalizar con conos de seguridad y/o señalética de advertencia.\">PASO 2 · Toca para revelar<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Asegurarse de que todas las personas estén fuera del equipo y todas las puertas cerradas. Solicitar un paso hacia atrás, a la vista del encargado, quien debe visualizar todas sus extremidades. Anunciar en voz alta y clara el inicio del movimiento.\">PASO 3 · Toca para revelar<br><small>Toca para descubrir</small></button></div><details><summary>Ver secuencia completa</summary><ol><li>Comunicar a las personas que intervienen el equipo.</li><li>Señalizar con conos de seguridad y/o señalética de advertencia.</li><li>Asegurarse de que todas las personas estén fuera del equipo y todas las puertas cerradas. Solicitar un paso hacia atrás, a la vista del encargado, quien debe visualizar todas sus extremidades. Anunciar en voz alta y clara el inicio del movimiento.</li></ol></details><div class=\"panel\"><h3>Lista de repaso (no es permiso de trabajo)</h3><label style=\"display:flex;gap:12px;align-items:center\"><input type=\"checkbox\" style=\"width:auto;margin:8px\">Personas informadas</label><label style=\"display:flex;gap:12px;align-items:center\"><input type=\"checkbox\" style=\"width:auto;margin:8px\">Equipo señalizado</label><label style=\"display:flex;gap:12px;align-items:center\"><input type=\"checkbox\" style=\"width:auto;margin:8px\">Personas fuera</label><label style=\"display:flex;gap:12px;align-items:center\"><input type=\"checkbox\" style=\"width:auto;margin:8px\">Puertas cerradas</label><label style=\"display:flex;gap:12px;align-items:center\"><input type=\"checkbox\" style=\"width:auto;margin:8px\">Paso atrás y extremidades visibles</label><label style=\"display:flex;gap:12px;align-items:center\"><input type=\"checkbox\" style=\"width:auto;margin:8px\">Aviso en voz alta y clara</label></div>"
    ],
    [
      "Accionamiento y señales",
      "Página 4 · doble mando y comunicación",
      "<img class=\"photo\" src=\"assets/jog-mando.png\" alt=\"Fotografía original del mando\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small><div class=\"grid\"><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Accionar ambos botones del Jog Control de doble mando. Según el documento, luego de 3 segundos la máquina empieza a moverse.\">PASO 1 · Toca para revelar<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Las personas que intervienen indican al encargado cuánto debe girar la llenadora mediante dedo índice y pulgar.\">PASO 2 · Toca para revelar<br><small>Toca para descubrir</small></button><button class=\"flip\" onclick=\"this.textContent=this.dataset.back;this.disabled=true\" data-back=\"Al alcanzar la posición deseada, indicar la detención mediante pulgares arriba con ambas manos.\">PASO 3 · Toca para revelar<br><small>Toca para descubrir</small></button></div><details><summary>Ver secuencia completa</summary><ol><li>Accionar ambos botones del Jog Control de doble mando. Según el documento, luego de 3 segundos la máquina empieza a moverse.</li><li>Las personas que intervienen indican al encargado cuánto debe girar la llenadora mediante dedo índice y pulgar.</li><li>Al alcanzar la posición deseada, indicar la detención mediante pulgares arriba con ambas manos.</li></ol></details><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>¿Qué señal indica detener el equipo en la posición deseada?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;La señal de detención es pulgares arriba con ambas manos.&quot;\">Pulgares arriba con ambas manos</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;La señal de detención es pulgares arriba con ambas manos.&quot;\">Índice y pulgar indicando distancia</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div>"
    ],
    [
      "Acceso y relación con SAM / LOTOTO",
      "Página 4 · condición de acceso",
      "<div class=\"notice\"><b>Regla crítica:</b> De ninguna forma las personas que intervienen podrán acceder sin autorización del encargado del Jog Control. Se aplicará bloqueo SAM o LOTOTO si se trata de un trabajo mayor.</div><div class=\"panel\" style=\"background:#f1f7f8\"><div class=\"tag\" style=\"color:#16796e\">RETO DE APRENDIZAJE</div><h3>¿Se puede acceder sin autorización del encargado?</h3><div class=\"choices\"><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='Revisa el contenido. '+&quot;El acceso sin autorización está prohibido.&quot;\">Sí, si se alcanzó la posición</button><button class=\"choice\" onclick=\"this.parentNode.nextElementSibling.textContent='¡Correcto! '+&quot;El acceso sin autorización está prohibido.&quot;\">No</button></div><div class=\"feedback\" aria-live=\"polite\"></div></div><button class=\"secondary\" onclick=\"openModule(0)\">Consultar módulo SAM & LOTOTO →</button>"
    ],
    [
      "Documento original y revisiones",
      "Páginas 1–5 · trazabilidad",
      "<p>GYE-ENV-SOP-076 · Guayaquil Beer · propietario Freddy Omar Marquez Silva · revisado 14/04/2026 · vigencia impresa 14/04/2027.</p><p>Revisión 001: Jorge Sarmiento / Nelson Arévalo, creación. Revisión 002: Freddy Marquez / Jorge Sarmiento, modificación: se elimina alarma continua, el stop de la máquina y paso 3 (bloqueo), paso 4 (continuidad de la tarea). Este histórico no reemplaza las instrucciones actuales, incluida la aplicación SAM o LOTOTO para trabajo mayor.</p><p>Aprobación: Lenin Fernando Salinas Tamayo, 14/04/2026.</p><div class=\"notice\">Verificar vigencia y aplicabilidad con Seguridad antes de uso oficial.</div><a href=\"https://ab-inbev.acadia.sysalli.com/browse/GYE-ENV-SOP-076/es-mx\" target=\"_blank\" rel=\"noopener\">Consultar Acadia</a><details><summary>Página original 1</summary><img class=\"photo\" src=\"assets/jog-1.png\" alt=\"Página 1\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small></details><details><summary>Página original 2</summary><img class=\"photo\" src=\"assets/jog-2.png\" alt=\"Página 2\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small></details><details><summary>Página original 3</summary><img class=\"photo\" src=\"assets/jog-3.png\" alt=\"Página 3\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small></details><details><summary>Página original 4</summary><img class=\"photo\" src=\"assets/jog-4.png\" alt=\"Página 4\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small></details><details><summary>Página original 5</summary><img class=\"photo\" src=\"assets/jog-5.png\" alt=\"Página 5\" onclick=\"document.getElementById('zoomimg').src=this.src;document.getElementById('zoom').showModal()\"><small>Imagen original del procedimiento · toca para ampliar</small></details>"
    ]
  ]
};
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.AcademiaLegacy = data;
})(globalThis);
