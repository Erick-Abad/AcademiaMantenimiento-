// Material didáctico derivado de la guía y de los documentos asociados.
// Los retos de práctica son independientes de la evaluación.
const lessons = [
  [
    'Reconoce cómo se protege al personal',
    ['Los sensores permiten detectar la presencia y la posición del envase en la alimentación, la introducción y la descarga.',
      'La detección y los dispositivos de seguridad cumplen una función distinta al aislamiento de energías. Ubica la cartilla SAM y LOTOTO específica antes de cualquier intervención.',
      'Una falla en el dispositivo de bloqueo requiere comunicar la novedad al área responsable y solicitar su reemplazo.'],
    'Un sensor de descarga deja de responder. ¿Cómo se maneja la novedad?',
    ['Se comunica la falla y se aplica el procedimiento de seguridad correspondiente.', 'Se continúa porque las botellas todavía salen.', 'Se registra el problema solo al cierre del turno.'],
    'La continuidad del flujo no confirma que los dispositivos de seguridad estén operativos.'
  ],
  [
    'Distingue el control de calidad de la apariencia de la botella',
    ['La condición visual del envase ayuda a detectar defectos, pero el SOP también exige comprobar variables del lavado.',
      'Relaciona la concentración de soda y la temperatura con el tipo de envase en producción. Revisa el registro del turno al estudiar cada control.'],
    'Las botellas se ven limpias, pero falta el registro de un control químico. ¿Qué corresponde?',
    ['Comprobar y registrar el control indicado para ese producto.', 'Dar el control por hecho usando solo la inspección visual.', 'Sustituir el dato con el del turno anterior.'],
    'El aspecto de la botella y el registro del proceso aportan evidencias diferentes.'
  ],
  [
    'Sigue el recorrido de una botella',
    ['La alimentación entrega envases a la lavadora. La introducción los incorpora al recorrido de lavado.',
      'El envase atraviesa las etapas de lavado y enjuague. La descarga lo entrega al transporte de salida.',
      'Ubica primero la etapa donde aparece un atasco o una desviación. Esto evita confundir una falla de carga con una de descarga.'],
    '¿En qué orden se estudia el flujo general?',
    ['Alimentación, introducción, lavado y transporte de salida.', 'Descarga, enjuague, alimentación y carga.', 'Lavado, introducción, alimentación y descarga.'],
    'Ubicar el evento en la secuencia ayuda a identificar qué subsistema revisar.'
  ],
  [
    'Interpreta las variables del lavado',
    ['La temperatura, la agitación, el tiempo de residencia y la preparación de soluciones intervienen en el resultado del lavado.',
      'El documento de operación distingue condiciones por envase o SKU y por tanque. Ubica la fila correspondiente antes de comparar un valor.',
      'Registra la desviación con su contexto: tipo de envase, tanque y momento del proceso.'],
    'Al cambiar el envase, ¿qué referencia sirve para evaluar la temperatura?',
    ['La fila del nuevo envase o SKU y la columna del tanque correspondiente.', 'La lectura de cualquier otro tanque.', 'La última lectura del envase anterior.'],
    'La referencia depende del envase y del tanque. Usar otro renglón puede ocultar una desviación.'
  ],
  [
    'Relaciona cada suministro con su función',
    ['Distingue la energía térmica del vapor, la soda como parte de la solución de lavado y el agua según la etapa en que se utiliza.',
      'El aire y los aditivos también tienen controles propios. Antes de reportar, identifica el suministro afectado y el punto donde se observó la novedad.'],
    'Hay una novedad al calentar los tanques. ¿Qué suministro se relaciona directamente con el calentamiento en el SOP?',
    ['Vapor.', 'Aire de un actuador de descarga.', 'Aditivo del lavado.'],
    'El SOP relaciona el vapor con el calentamiento de los tanques de soda.'
  ],
  [
    'Separa la entrega de botellas del movimiento que la acciona',
    ['Las levas, los transportadores y la descarga forman parte de la entrega de botellas. El servomotor proporciona el movimiento controlado en el conjunto que describe el SWI de KHS.',
      'Al describir la falla, diferencia el síntoma en la botella del comportamiento del accionamiento. La guía menciona descarga y la referencia adjunta se concentra en el servomotor.'],
    'Se acumulan botellas a la salida. ¿Qué descripción ayuda a iniciar el diagnóstico?',
    ['Indicar el punto de acumulación y si la descarga y el transportador se mueven.', 'Declarar sin comprobación que el motor se quemó.', 'Indicar únicamente el volumen total del turno.'],
    'Una descripción observable permite distinguir una interferencia del flujo de una falla de accionamiento.'
  ],
  [
    'Observa la extracción como un conjunto',
    ['El proceso separa etiquetas del flujo de lavado. Reconoce la malla, los cepillos y el transporte del material extraído antes de estudiar el compactador.',
      'El documento de montaje exige comprobar el comportamiento de la malla durante la prueba. Relaciona los atascos con el punto en el que se observa la acumulación.'],
    'Después del montaje aparecen etiquetas acumuladas. ¿Qué comprobación del SWI conviene localizar?',
    ['La verificación de que la malla no se trabe.', 'La clasificación final de las cajas.', 'La tabla de temperaturas de todos los tanques.'],
    'El estado de la malla afecta el paso y la separación de etiquetas.'
  ],
  [
    'Distingue filtrado y distribución del enjuague',
    ['Los filtros y cedazos retienen material. Las duchas y los tubos de rociado distribuyen el enjuague en los puntos previstos.',
      'Un patrón de rociado irregular y un filtro con residuos son observaciones diferentes. La referencia adjunta describe cómo se verifica la calibración de las duchas.'],
    'Ves un patrón de enjuague desviado en las botellas de prueba. ¿Qué documento respalda estudiar esa condición?',
    ['La calibración de duchas de enjuague.', 'La ficha de servomotor de descarga.', 'El montaje de insertos plásticos.'],
    'El SWI de duchas se centra en su calibración. El mantenimiento de filtros requiere identificar su referencia aplicable.'
  ],
  [
    'Relaciona el formato con la geometría del envase',
    ['El formato define el envase previsto y las guías que lo conducen. Identifica qué ajustes son de carga y cuáles dependen de la salida.',
      'Una prueba del formato permite observar alineación e interferencias antes de considerar estable el flujo.'],
    'Tras un cambio de SKU, el envase toca una guía. ¿Qué dato se verifica primero en el documento?',
    ['Si la guía instalada corresponde al formato que se va a producir.', 'Si el nombre del turno coincide con el anterior.', 'Si hay suficientes etiquetas en el almacén.'],
    'La compatibilidad de la guía con el formato precede a interpretar cualquier roce como falla de la máquina.'
  ],
  [
    'Entiende qué significa sincronizar',
    ['La carga, la cadena y la descarga deben coordinar sus movimientos para entregar y recibir el envase sin interferencias.',
      'La revisión de sincronismo se apoya en posiciones de referencia y en la observación del paso de botellas. El documento mostrado corresponde a la lavadora KHS.'],
    'Durante la comprobación, los gavilanes coinciden con una posición que produce un choque. ¿Qué indica ese hallazgo?',
    ['Hay una interferencia que debe investigarse con la referencia de sincronización.', 'La posición es correcta porque el equipo se mueve.', 'El problema confirma una concentración de soda alta.'],
    'El movimiento por sí solo no demuestra que dos mecanismos estén sincronizados.'
  ],
  [
    'Describe una falla antes de escalarla',
    ['Anota qué cambió, dónde ocurrió y cuándo se repite. Distingue lo observado de la causa supuesta.',
      'La referencia de lubricación permite localizar puntos de mantenimiento. Para un desvío que exceda el alcance del operador, comunica la novedad al personal responsable.'],
    '¿Qué reporte sirve más al personal que atiende la falla?',
    ['«El ruido comenzó en la descarga al cambiar de formato y se repite en el mismo punto».', '«La lavadora está mal».', '«Cambiar todas las piezas de la línea».'],
    'Un reporte útil describe síntomas, ubicación y contexto sin dar por demostrada una causa.'
  ],
  [
    'Reconoce componentes de la transmisión',
    ['Diferencia componentes que transmiten el movimiento, como cadenas y reductores, de los que soportan o guían el paso del conjunto.',
      'Usa el recorrido de las canastillas para ubicar bujes, guías, ejes y catarinas. El documento asociado por la guía es de limpieza y complementa la identificación de zonas.'],
    '¿Qué pareja pertenece al conjunto de transmisión del movimiento?',
    ['Cadena y catarina.', 'Cepillo de piso y pala.', 'Caja de embalaje y rótulo.'],
    'La catarina y la cadena trabajan juntas en el movimiento del sistema.'
  ],
  [
    'Ubica las bombas y el recorrido del líquido',
    ['Los carros de inyección y las bombas intervienen en la circulación y distribución del líquido. Sigue el recorrido hasta el punto donde se aplica.',
      'Distingue falta de flujo, fuga visible y ruido anormal. El PDF vinculado en la guía es de lubricación y no desarrolla toda la operación de estos equipos.'],
    'El líquido ya no llega al punto de inyección. ¿Qué parte del recorrido debes poder identificar?',
    ['La alimentación, la bomba y la conducción hasta el punto de inyección.', 'Solo la descarga de las botellas.', 'El registro de personal autorizado, sin mirar el circuito.'],
    'Seguir el circuito ayuda a ubicar la zona de la desviación antes de atribuirle una causa.'
  ],
  [
    'Lee el mapa de lubricación',
    ['Los esquemas separan el sistema centralizado, la transmisión principal y los puntos de carga, descarga y extracción.',
      'Identifica el conjunto antes de interpretar una marca del esquema. Busca en la fuente qué puntos conforman cada grupo.'],
    '¿Por qué importa distinguir el reductor principal de una chumacera de descarga?',
    ['Pertenecen a conjuntos distintos y sus puntos deben consultarse en el esquema correspondiente.', 'Porque el lubricante siempre se selecciona por el color de la máquina.', 'Porque solo el sistema de carga tiene mantenimiento.'],
    'La referencia organiza los puntos por conjunto para evitar confusiones de ubicación.'
  ],
  [
    'Relaciona la herramienta con la tarea',
    ['Identifica el tipo y la medida de la fijación antes de elegir el destornillador, la llave o la pinza.',
      'Revisa el estado de la herramienta. Distingue la identificación del componente del uso autorizado de una herramienta en el equipo.'],
    'La herramienta resbala en una fijación. ¿Qué dato conviene verificar antes de continuar?',
    ['El tipo, la medida y el estado de la herramienta en relación con la fijación.', 'La antigüedad del turno.', 'El color del envase que se lava.'],
    'Una herramienta inadecuada puede dañar la fijación y dificultar el trabajo.'
  ],
  [
    'Distingue una observación de un criterio de descarte',
    ['Ubica los portacanastillas, bujes, pines, tornillería e insertos. Registra qué componente presenta desgaste y en qué posición se encuentra.',
      'El documento asociado explica el montaje de insertos. La decisión de descarte debe contrastarse con el criterio aplicable a la pieza y al equipo.'],
    'Un inserto evidencia desgaste. ¿Qué información hace falta antes de decidir si se descarta?',
    ['El criterio de descarte de esa pieza y la condición observada.', 'La preferencia del operador que está en turno.', 'El código de un repuesto de otra máquina.'],
    'El desgaste es una observación. El criterio definido para la pieza determina qué hacer con ese hallazgo.'
  ],
  [
    'Identifica una señal neumática y una eléctrica',
    ['Una fuga de aire afecta el sistema neumático. Una pérdida de señal del encoder pertenece al accionamiento y requiere otra referencia.',
      'La guía agrupa válvulas reguladoras, control de agua y fugas de aire. Su PDF vinculado trata del servomotor, por lo que se usa aquí para reconocer la diferencia.'],
    'Escuchas una fuga en una conexión de aire. ¿Qué familia de componentes se relaciona primero con ese síntoma?',
    ['La neumática.', 'La señal del encoder.', 'El código de presentación del envase.'],
    'La fuga de una conexión de aire orienta al circuito neumático. Conviene describir su ubicación antes de escalar.'
  ],
  [
    'Usa el plan de reacción ante roturas',
    ['Ubica el punto donde se encontró vidrio: carga, lavado o salida. Relaciona la observación con el estado del equipo y el momento del proceso.',
      'El SOP presenta un plan de reacción que vincula novedades y verificaciones. Reporta el hallazgo y consulta el renglón aplicable antes de proponer una corrección.'],
    'Detectas vidrio en la salida. ¿Cuál de estos registros facilita aplicar el plan de reacción?',
    ['Punto de salida, momento del evento, formato y condiciones observadas.', 'Únicamente el nombre del documento.', 'Una causa asumida sin registrar el punto del hallazgo.'],
    'El plan se aplica con una descripción verificable de la novedad, no solo con una suposición sobre su causa.'
  ]
];

module.exports = lessons.map(([objective, points, prompt, options, feedback]) => ({ objective, points, prompt, options, feedback }));
